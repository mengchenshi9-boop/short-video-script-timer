"use client";
// The owner's analytics tags (lib/site-config.json "analyticsTags"), loaded on the
// production build only. Renders nothing: the effect appends each vendor's loader
// script to <head> once, after hydration. Vendor bootstrap is ordinary code, never
// script text. Every address here is a measurement vendor named by the tag format;
// the production CSP already allows these hosts (worker.mjs withMeasurementHosts).
import { useEffect } from "react";
import siteConfig from "../lib/site-config.json";

function addScript(src: string, attrs: Record<string, string> = {}, async = true): void {
  const script = document.createElement("script");
  script.src = src;
  if (async) script.async = true;
  for (const [key, value] of Object.entries(attrs)) script.setAttribute(key, value);
  document.head.appendChild(script);
}

function loadTags(): void {
  const tags = (siteConfig as { analyticsTags?: Record<string, unknown> }).analyticsTags;
  if (!tags || typeof tags !== "object") return;
  const w = window as any;

  // Google Analytics 4
  const ga4 = typeof tags.ga4 === "string" ? tags.ga4.trim() : "";
  if (ga4 && !document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
    w.dataLayer = w.dataLayer || [];
    if (typeof w.gtag !== "function") {
      w.gtag = function () {
        w.dataLayer.push(arguments);
      };
    }
    w.gtag("js", new Date());
    w.gtag("config", ga4);
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`);
  }

  // Microsoft Clarity
  const clarity = typeof tags.clarity === "string" ? tags.clarity.trim() : "";
  if (clarity && !document.querySelector('script[src*="clarity.ms/tag/"]')) {
    if (typeof w.clarity !== "function") {
      w.clarity =
        w.clarity ||
        function (...args: unknown[]) {
          (w.clarity.q = w.clarity.q || []).push(args);
        };
      w.clarity.q = w.clarity.q || [];
    }
    addScript(`https://www.clarity.ms/tag/${encodeURIComponent(clarity)}`);
  }

  // Google Tag Manager
  const gtm = typeof tags.gtm === "string" ? tags.gtm.trim() : "";
  if (gtm && !document.querySelector('script[src*="googletagmanager.com/gtm.js"]')) {
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    addScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm)}`);
  }

  // Cloudflare Web Analytics
  const cloudflare = typeof tags.cloudflare === "string" ? tags.cloudflare.trim() : "";
  if (cloudflare && !document.querySelector('script[src*="static.cloudflareinsights.com"]')) {
    addScript("https://static.cloudflareinsights.com/beacon.min.js", {
      "data-cf-beacon": JSON.stringify({ token: cloudflare }),
    }, false);
  }

  // Plausible
  const plausible = tags.plausible as { src?: unknown; domain?: unknown } | undefined;
  const src = typeof plausible?.src === "string" ? plausible.src : "";
  const domain = typeof plausible?.domain === "string" ? plausible.domain : "";
  if (src && domain && !document.querySelector('script[data-domain], script[src*="plausible.io/js/script"]')) {
    try {
      if (new URL(src).protocol === "https:") addScript(src, { "data-domain": domain });
    } catch {
      /* an invalid src is skipped, never guessed */
    }
  }
}

export function AnalyticsTags(): null {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    loadTags();
  }, []);
  return null;
}
