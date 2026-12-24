"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Footer, Header } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";
import type { SiteConfig } from "@/lib/site-config";

/** Brand mark: the site's logo at a fixed size, with its name beside it. */
function Brand({ config }: { config: SiteConfig }) {
  return (
    <Link href="/" className="st-brand" aria-label={config.brandName}>
      {config.brandLogo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={config.brandLogo} alt="" width="28" height="28" className="st-brand-mark" />
      ) : null}
      <span className="st-brand-name">{config.brandName}</span>
    </Link>
  );
}

export function SiteHeader({ config, currentPath }: { config: SiteConfig; currentPath?: string }) {
  const ui = uiStringsFor(config.language || "en");
  const pathname = usePathname();
  const path = currentPath ?? pathname;
  const links = [...config.nav];
  if (!links.some((l) => l.href === "/contact/")) links.push({ label: ui.contact, href: "/contact/" });
  return (
    <Header
      brand={<Brand config={config} />}
      links={links.map((l) => (
        <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}>{l.label}</Link>
      ))}
      menuLabel={ui.menu}
      className="st-header"
    />
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  return (
    <Footer
      className="st-footer"
      smallprint={
        <>
          <p>{config.footerNote}</p>
          <p>© {new Date().getFullYear()} {config.brandName}</p>
        </>
      }
    >
      {(config.footerGroups ?? []).map((g) => (
        <div key={g.title} className="st-footer-group">
          <h2>{g.title}</h2>
          <ul>
            {g.links.map((l) => (
              <li key={l.href}><Link href={l.href}>{l.label}</Link></li>
            ))}
          </ul>
        </div>
      ))}
    </Footer>
  );
}

export function SkipLink() {
  const ui = uiStringsFor("en");
  return <a href="#main" className="st-skip">{ui.skip}</a>;
}
