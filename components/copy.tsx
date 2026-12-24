import type { ReactNode } from "react";
import { inline } from "./Layout";

export { inline };

/** Split a frozen-copy body into paragraphs, rendering each through the shared copy renderer. */
export function paras(body: string): ReactNode[] {
  return body
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((p, i) => <p key={i}>{inline(p)}</p>);
}
