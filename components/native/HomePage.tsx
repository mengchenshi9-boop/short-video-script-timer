import { inline } from "../Layout";
import { uiStringsFor } from "../../lib/ui-strings";
import { SiteHeader, SiteFooter, SkipLink } from "../site/SiteChrome";
import ScriptTimer from "./ScriptTimer";
import type { NativeRouteProps } from "./registry";

const SAMPLE = {
  hook: "Stop scrolling if your hooks always flop. The first three seconds decide whether anyone watches the rest of your video.",
  demo: "Here is the middle of the script, where you show the thing and keep the viewer with you. Paste your draft into this box and watch the timer count the words line by line. Any stage direction you write in square brackets or parentheses is skipped, because you never say it out loud on camera. Change the target length with the chips above and the whole track moves with it. Type your own words per minute and every figure updates at once. When the total runs long, cut from this middle part first, because a hook and a call to action are harder to shorten than a demo that rambles.",
  cta: "Save this timer, paste your next draft, and trim the hook before you hit record on your next short video.",
};
const SAMPLE_TARGET = 60;

/** The plan's two pictures, each proving the section it sits in. */
const PICTURES: Record<string, { src: string; alt: string }> = {
  "what-it-is": {
    src: "/images/creator-phone-script.png",
    alt: "A creator holding a phone in front of a camera, reading a script written out line by line.",
  },
};

type HookEdit = { removed: string; kept: string; after: string; caption: string };
type Item = string | { title?: string; body?: string; text?: string; hookEdit?: HookEdit };
export type { Item };

const paras = (body: string) => body.split(/\n\s*\n/).filter(Boolean);

export function ItemList({ items, ordered }: { items: readonly Item[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag className="st-items">
      {items.map((x, j) =>
        typeof x === "string" ? <li key={j}>{inline(x)}</li> : (
          <li key={j}>
            {x.title ? <h3>{inline(x.title)}</h3> : null}
            {x.body ? paras(x.body).map((p, k) => <p key={k}>{inline(p)}</p>) : null}
            {x.text ? <p>{inline(x.text)}</p> : null}
            {x.hookEdit ? (
              <figure className="ss-stack">
                <div className="ss-grid">
                  <div>
                    <strong>Before · 15 words</strong>
                    <p>“<del>{x.hookEdit.removed}</del> {x.hookEdit.kept}”</p>
                  </div>
                  <div>
                    <strong>After · 7 words</strong>
                    <p>“{x.hookEdit.after}”</p>
                  </div>
                </div>
                <figcaption>{x.hookEdit.caption}</figcaption>
              </figure>
            ) : null}
          </li>
        ),
      )}
    </Tag>
  );
}

export default function HomePage({ content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language || "en");
  const ctas = content.ctas ?? [];
  const hasFaq = !!content.faq?.length;
  return (
    <>
      <SkipLink />
      <SiteHeader config={config} />
      <main id="main" className="st-home">
        <section className="st-stage" id="tool" aria-labelledby="st-title">
          <h1 className="st-title" id="st-title">{content.h1}</h1>
          <ScriptTimer t={t} sample={SAMPLE} sampleTarget={SAMPLE_TARGET} />
        </section>

        {content.heroText ? <p className="st-lede">{inline(content.heroText)}</p> : null}

        {content.sections.filter((s) => s.id !== "closing").map((s) => (
          <section className="st-sec" key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
            <h2 id={`${s.id}-h`}>{inline(s.title)}</h2>
            {s.id === "how-it-calculates" ? (
              <>
                {paras(s.body).map((p, j) => <p key={j}>{inline(p)}</p>)}
                {s.table ? (
                  <div className="ss-scroll">
                    <table className="st-table">
                      <tbody>
                        {(s.table.rows as unknown as { cells: string[] }[]).map((r, j) => (
                          <tr key={j}>{j === 0 ? r.cells.map((c) => <th key={c} scope="col">{c}</th>) : r.cells.map((c, k) => <td key={k}>{inline(c)}</td>)}</tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
                <details className="ss-faq-item st-deep">
                  <summary>{t.moreOptions}</summary>
                  <div className="ss-faq-answer">
                    {s.items ? <ItemList items={s.items as Item[]} /> : null}
                    {s.steps ? <ItemList items={s.steps as Item[]} ordered /> : null}
                  </div>
                </details>
              </>
            ) : s.id === "what-it-is" ? (
              <div className="st-two-col">
                <div>
                  {paras(s.body).map((p, j) => <p key={j}>{inline(p)}</p>)}
                </div>
                {s.items ? <ItemList items={s.items as Item[]} /> : null}
              </div>
            ) : (
              <>
                {paras(s.body).map((p, j) => <p key={j}>{inline(p)}</p>)}
                {s.items ? <ItemList items={s.items as Item[]} /> : null}
                {s.steps ? <ItemList items={s.steps as Item[]} ordered /> : null}
                {s.table ? (
                  <div className="ss-scroll">
                    <table className="st-table">
                      <tbody>
                        {(s.table.rows as unknown as { cells: string[] }[]).map((r, j) => (
                          <tr key={j}>{j === 0 ? r.cells.map((c) => <th key={c} scope="col">{c}</th>) : r.cells.map((c, k) => <td key={k}>{inline(c)}</td>)}</tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </>
            )}
            {PICTURES[s.id] ? (
              <figure className="st-figure">
                {PICTURES[s.id].src === "/images/creator-phone-script.png"
                ? <img src={PICTURES[s.id].src} alt={PICTURES[s.id].alt} width={1200} height={800} loading="eager" fetchPriority="high" />
                : <img src={PICTURES[s.id].src} alt={PICTURES[s.id].alt} width={1200} height={800} loading="lazy" />}
              </figure>
            ) : null}
            {s.id === "closing" && ctas.length ? (
              <p className="st-closing-ctas">
                {ctas.map((c) => <a key={c.href} className="st-btn st-btn-primary" href={c.href === "/" ? "#tool" : c.href}>{c.label}</a>)}
              </p>
            ) : null}
          </section>
        ))}

        {hasFaq ? (
          <section className="st-sec" id="faq" aria-labelledby="faq-h">
            <h2 id="faq-h">{t.faq}</h2>
            <div className="ss-faq st-faq">
              {content.faq!.map((f) => (
                <details className="ss-faq-item" key={f.question}>
                  <summary>{f.question}</summary>
                  <div className="ss-faq-answer">{paras(f.answer).map((p, j) => <p key={j}>{inline(p)}</p>)}</div>
                </details>
              ))}
            </div>
          </section>
        ) : null}
        {content.sections.filter((s) => s.id === "closing").map((s) => (
          <section className="st-sec" key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
            <h2 id={`${s.id}-h`}>{inline(s.title)}</h2>
            {paras(s.body).map((p, j) => <p key={j}>{inline(p)}</p>)}
            {s.id === "closing" && ctas.length ? (
              <p className="st-closing-ctas">
                {ctas.map((c) => <a key={c.href} className="st-btn st-btn-primary" href={c.href === "/" ? "#tool" : c.href}>{c.label}</a>)}
              </p>
            ) : null}
          </section>
        ))}

      </main>
      <SiteFooter config={config} />
    </>
  );
}
