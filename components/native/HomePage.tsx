import { inline } from "../Layout";
import { uiStringsFor } from "../../lib/ui-strings";
import { SiteHeader, SiteFooter, SkipLink } from "../site/SiteChrome";
import ScriptTimer from "./ScriptTimer";
import type { NativeRouteProps } from "./registry";

const SAMPLE = {
  hook: "Stop scrolling if your hooks always flop. The first line is the whole video, because most people leave before the second one.",
  demo: "This timer splits your script into three parts and shows the speaking time for each one. Paste your hook, your demo and your call to action into the boxes. Pick how long the video should run. The bar shows how much of that length your words take. Each box counts its words, skips stage directions in brackets and leaves out short shouted captions. Change the speaking pace if you talk fast or slow. Cut lines until the bar lands on the mark. Read it aloud once to check, because the timer estimates and your voice decides. When the bar turns red you are over, so cut the demo first. When there is room left, add one more reason to stay.",
  cta: "If this saved you a retake, follow for the next one and drop your hook length in the comments.",
};
const SAMPLE_TARGET = 60;

/** The plan's two pictures, each proving the section it sits in. */
const PICTURES: Record<string, { src: string; alt: string }> = {
  "what-it-is": {
    src: "/images/creator-phone-script.png",
    alt: "A creator holding a phone in front of a camera, reading a script written out line by line.",
  },
  "what-is-not-counted": {
    src: "/images/silent-product-shot.png",
    alt: "A phone on a tripod filming a product with nobody speaking: a shot with no words to time.",
  },
};

type Item = string | { title?: string; body?: string; text?: string };

const paras = (body: string) => body.split(/\n\s*\n/).filter(Boolean);

function ItemList({ items, ordered }: { items: readonly Item[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag className="st-items">
      {items.map((x, j) =>
        typeof x === "string" ? <li key={j}>{inline(x)}</li> : (
          <li key={j}>
            {x.title ? <h3>{inline(x.title)}</h3> : null}
            {x.body ? paras(x.body).map((p, k) => <p key={k}>{inline(p)}</p>) : null}
            {x.text ? <p>{inline(x.text)}</p> : null}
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

        {content.sections.map((s) => (
          <section className="st-sec" key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
            <h2 id={`${s.id}-h`}>{inline(s.title)}</h2>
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
            {PICTURES[s.id] ? (
              <figure className="st-figure">
                <img src={PICTURES[s.id].src} alt={PICTURES[s.id].alt} width={1200} height={800} loading="lazy" />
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

      </main>
      <SiteFooter config={config} />
    </>
  );
}
