"use client";

import { useState, type FormEvent } from "react";
import { uiStringsFor, type UiStrings } from "../../lib/ui-strings";
import { inline } from "../Layout";
import { paras } from "../copy";
import { SkipLink, SiteHeader, SiteFooter } from "../site/SiteChrome";
import type { NativeRouteProps } from "./registry";

export default function ContactPage({ content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language || "en");
  const s = content.sections[0];
  const [status, setStatus] = useState("");
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setBusy(true);
    setStatus(t.contactSending);
    setFailed(false);
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, path: "/contact/" }),
      });
      const body = await response.json().catch(() => ({}) as Record<string, unknown>);
      if (response.ok && body.ok) {
        form.reset();
        setStatus(t.contactSent);
      } else {
        setFailed(true);
        setStatus(response.status === 429 ? t.contactRateLimited : t.contactFailed);
      }
    } catch {
      setFailed(true);
      setStatus(t.contactFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SkipLink />
      <SiteHeader config={config} />
      <main id="main" className="st-contact">
        <header className="st-legal-head">
          <h1>{content.h1}</h1>
          <p>{inline(content.heroText)}</p>
        </header>
        <div className="st-contact-grid">
          {s ? (
            <div className="st-legal-body">
              <section className="st-sec">
                {s.body ? paras(s.body) : null}
                {s.items ? <ul className="st-items">{s.items.map((x, j) => <li key={j}>{typeof x === "string" ? inline(x) : inline((x as { text?: string }).text ?? "")}</li>)}</ul> : null}
              </section>
            </div>
          ) : null}
          <form data-shipsite-contact className="st-form" onSubmit={submit} aria-busy={busy || undefined}>
            <label htmlFor="c-email">{t.contactEmail}</label>
            <input id="c-email" type="email" name="email" required maxLength={254} autoComplete="email" disabled={busy} />
            <label htmlFor="c-message">{t.contactMessage}</label>
            <textarea id="c-message" name="message" rows={7} required maxLength={5000} disabled={busy} />
            <button type="submit" className="st-btn st-btn-primary" aria-disabled={busy || undefined}>{busy ? t.contactSending : t.contactSend}</button>
            <p className="st-hint">{t.contactRetention}</p>
            <p className={failed ? "st-status is-error" : "st-status"} data-shipsite-status role="status" aria-live="polite">{status}</p>
          </form>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}

export type { UiStrings };
