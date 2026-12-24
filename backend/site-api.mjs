// The site's own JSON routes: the contact form and the kit's events.
// Both answer JSON only under /api/, never to a page request. The site sells nothing,
// so there is no checkout, webhook or product here.

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });

const clean = (value, max) => (typeof value === "string" ? value.replace(/\u0000/g, "").trim().slice(0, max) : "");

/** Rate limit per visitor: on a preview, QA's visits carry x-shipsite-qa-visit, so key on it when present. */
function visitorKey(request, env) {
  const visit = request.headers.get("x-shipsite-qa-visit");
  if (env.SHIPSITE_ENVIRONMENT === "preview" && visit) return `visit:${visit.slice(0, 64)}`;
  const ip = request.headers.get("cf-connecting-ip") ?? "";
  return ip ? `ip:${ip}` : "";
}

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const hits = new Map();

function overLimit(key) {
  if (!key) return false;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) return true;
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function handleContact(request, env) {
  if (typeof env.DB?.prepare !== "function") return json(503, { ok: false, error: "db_unavailable" });
  if (overLimit(visitorKey(request, env))) return json(429, { ok: false, error: "rate_limited" });

  let form;
  try {
    form = await request.json();
  } catch {
    return json(400, { ok: false, error: "bad_request" });
  }
  const payload = form && typeof form === "object" && !Array.isArray(form) ? form : {};
  const email = clean(payload.email, 254);
  const message = clean(payload.message, 5000);
  if (!email || !EMAIL.test(email)) return json(422, { ok: false, error: "invalid_email" });
  if (!message) return json(422, { ok: false, error: "empty_message" });

  const stored = {};
  for (const [key, value] of Object.entries(payload)) {
    const text = clean(value, key === "message" ? 5000 : 200);
    if (text) stored[key] = text;
  }
  stored.email = email;
  stored.message = message;
  const path = clean(payload.path, 200) || "/contact/";
  const id = "msg_" + Array.from(crypto.getRandomValues(new Uint8Array(8))).map((byte) => byte.toString(16).padStart(2, "0")).join("");
  const createdAt = new Date().toISOString();
  try {
    await env.DB.prepare("INSERT INTO shipsite_contact_messages (id, path, payload, created_at) VALUES (?, ?, ?, ?)")
      .bind(id, path, JSON.stringify(stored), createdAt).run();
  } catch (error) {
    console.error(`contact-store-failed: ${error?.message ?? error}`);
    return json(500, { ok: false, error: "store_failed" });
  }
  return json(201, { ok: true, id });
}

export async function handleEvents(request, env) {
  // A missing event database is a failure, not silence: the worker answers
  // honestly (503) so the gap is observable, instead of acknowledging an
  // event nothing stored (this run's finding: the deployed Worker had no D1
  // binding and every page_view answered 202 ok while losing the row).
  if (typeof env.DB?.prepare !== "function") return json(503, { ok: false, error: "db_unavailable" });
  let body;
  try {
    body = await request.json();
  } catch {
    return json(202, { ok: false });
  }
  const name = clean(body?.name, 64);
  if (!name) return json(202, { ok: false });
  const path = clean(body?.path, 200) || "/";
  // Aggregate only: no session id, attempt id or checkout reference is ever kept.
  const props = body?.props && typeof body.props === "object" && !Array.isArray(body.props) ? body.props : {};
  const safe = {};
  for (const [key, value] of Object.entries(props)) {
    if (["sid", "attempt_id", "checkout_id", "session_id"].includes(key)) continue;
    if (["string", "number", "boolean"].includes(typeof value)) safe[key] = typeof value === "string" ? clean(value, 200) : value;
  }
  if (env.SHIPSITE_EVENT_VERSION) safe.site_version_id = env.SHIPSITE_EVENT_VERSION;
  try {
    await env.DB.prepare("INSERT INTO shipsite_events (name, path, props, created_at) VALUES (?, ?, ?, ?)")
      .bind(name, path, JSON.stringify(safe), new Date().toISOString()).run();
  } catch (error) {
    return json(503, { ok: false, error: "store_failed" });
  }
  return json(202, { ok: true });
}

/** Returns a Response for an /api/ path, else null. */
export async function handleApi(request, env) {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/")) return null;
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { ...JSON_HEADERS, Allow: "POST, OPTIONS" } });
  }
  if (url.pathname === "/api/_site/contact" && request.method === "POST") return handleContact(request, env);
  if (url.pathname === "/api/_site/events" && request.method === "POST") return handleEvents(request, env);
  if (url.pathname === "/api/_site/contact" || url.pathname === "/api/_site/events") {
    return json(405, { ok: false, error: "method_not_allowed" });
  }
  return json(404, { ok: false, error: "not_found" });
}
