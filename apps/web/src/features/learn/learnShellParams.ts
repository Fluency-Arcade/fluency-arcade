import { DEFAULT_INTERFACE_LANG } from "@fluency-arcade/core/i18n/interfaceLangs";
import { lang } from "next/root-params";

/**
 * A `/learn` page's params to prerender in this shell: all of them in the
 * default language's, the only shell `next.config.ts` sends `/learn` to
 * (ADR 0037), and only the first in the others, as Cache Components needs
 * one of each route.
 */
export async function learnShellParams<T>(params: T[]): Promise<T[]> {
  return (await lang()) === DEFAULT_INTERFACE_LANG
    ? params
    : params.slice(0, 1);
}
