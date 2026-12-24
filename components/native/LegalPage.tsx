import type { ReactNode } from "react";
import { inline } from "../Layout";
import { paras } from "../copy";
import { uiStringsFor } from "../../lib/ui-strings";
import { SkipLink, SiteHeader, SiteFooter } from "../site/SiteChrome";
import type { NativeRouteProps } from "./registry";

type Item = string | { title?: string; text?: string };

/** A legal page: a contents index beside the sections, each reached by its anchor. */
export function LegalPage({ content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language || "en");
  const page = content as NativeRouteProps["content"] & { lastUpdated?: string; dateModified?: string };
  const updated = page.lastUpdated || page.dateModified;
  return (
    <>
      <SkipLink />
      <SiteHeader config={config} />
      <main id="main" className="st-legal">
        <header className="st-legal-head">
          <h1>{content.h1}</h1>
          <p>{inline(content.heroText)}</p>
          {updated ? <p className="st-hint"><time dateTime={updated}>{updated}</time></p> : null}
        </header>
        <nav className="st-toc" aria-label={t.tocLabel}>
          <ol>
            {content.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}
          </ol>
        </nav>
        <div className="st-legal-body">
          {content.sections.map((s) => (
            <section className="st-sec" key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
              <h2 id={`${s.id}-h`}>{s.title}</h2>
              {paras(s.body)}
              {s.items ? <ul className="st-items">{(s.items as Item[]).map((x, j) => <li key={j}>{typeof x === "string" ? inline(x) : inline(x.text ?? x.title ?? "")}</li>)}</ul> : null}
            </section>
          ))}
        </div>
        <p className="st-legal-foot">{t.legalContactLine}</p>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
