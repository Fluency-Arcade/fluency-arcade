import {
  DEFAULT_INTERFACE_LANG,
  isInterfaceLang,
} from "@fluency-arcade/core/i18n/interfaceLangs";

/** Pages outside a course: always in the default language's shell. */
const OUTSIDE_COURSE = ["learn", "privacy", "terms", "credits"];

/**
 * The page a request for `pathname` is served from (ADR 0037): under the
 * shell of `packId`'s base language (ids are `<target>-<base>`), or the
 * default language's with no course, a base with no interface text, or a
 * page outside a course.
 */
export function shellPath(pathname: string, packId: string | undefined) {
  const base = packId?.split("-")[1];
  const outside = OUTSIDE_COURSE.includes(pathname.split("/")[1] ?? "");
  const lang =
    !outside && isInterfaceLang(base) ? base : DEFAULT_INTERFACE_LANG;

  return `/${lang}${pathname === "/" ? "" : pathname}`;
}
