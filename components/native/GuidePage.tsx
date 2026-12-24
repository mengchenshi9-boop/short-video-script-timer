import { inline } from "../Layout";
import { SiteHeader, SiteFooter, SkipLink } from "../site/SiteChrome";
import { ItemList, type Item } from "./HomePage";
import type { NativeRouteProps } from "./registry";

const paras = (body: string) => body.split(/\n\s*\n/).filter(Boolean);

export default function GuidePage({ content, config }: NativeRouteProps) {
  const ctas = content.ctas ?? [];
  return (
    <>
      <SkipLink />
      <SiteHeader config={config} />
      <main id="main" className="st-home">
        <header className="st-legal-head">
          <h1>{content.h1}</h1>
          {content.heroText ? <p>{inline(content.heroText)}</p> : null}
        </header>

        {content.sections.map((s) => (
          <section className="st-sec" key={s.id} id={s.id} aria-labelledby={s.title ? `${s.id}-h` : undefined}>
            {s.title ? <h2 id={`${s.id}-h`}>{inline(s.title)}</h2> : null}
            {paras(s.body).map((p, j) => <p key={j}>{inline(p)}</p>)}
            {s.items ? <ItemList items={s.items as Item[]} /> : null}
            {s.steps ? <ItemList items={s.steps as Item[]} ordered /> : null}
            {s.table ? (
              <div className="ss-scroll">
                <table className="st-table">
                  {s.table.caption ? <caption>{inline(s.table.caption)}</caption> : null}
                  <tbody>
                    {s.table.rows.map((r, j) => (
                      <tr key={j}>{j === 0 ? r.cells.map((c) => <th key={c} scope="col">{inline(c)}</th>) : r.cells.map((c, k) => <td key={k}>{inline(c)}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </section>
        ))}

        {content.faq?.length ? (
          <section className="st-sec" id="faq" aria-labelledby="faq-h">
            <h2 id="faq-h">Frequently asked</h2>
            <div className="ss-faq st-faq">
              {content.faq.map((f) => (
                <details className="ss-faq-item" key={f.question}>
                  <summary>{f.question}</summary>
                  <div className="ss-faq-answer">{paras(f.answer).map((p, j) => <p key={j}>{inline(p)}</p>)}</div>
                </details>
              ))}
            </div>
          </section>
        ) : null}

        {ctas.length ? (
          <section className="st-sec" id="closing" aria-labelledby="closing-h">
            <h2 id="closing-h">Time your own script</h2>
            <p>The timer runs as you type on the home page — paste a hook, a demo and a CTA and read the verdict.</p>
            <p className="st-closing-ctas">
              {ctas.map((c) => <a key={c.href} className="st-btn st-btn-primary" href={c.href === "/" ? "#tool" : c.href}>{c.label}</a>)}
            </p>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
