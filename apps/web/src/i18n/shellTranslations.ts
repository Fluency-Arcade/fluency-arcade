import {
  DEFAULT_INTERFACE_LANG,
  type InterfaceLang,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { getTranslations } from "next-intl/server";

/**
 * The translator for the static shell (page titles, fallbacks) and pages
 * outside a course: the default interface language, asked for by name so no
 * cookie is read and the page stays static.
 */
export const getShellTranslations = () =>
  getTranslations({ locale: DEFAULT_INTERFACE_LANG });

/**
 * The translator of a server component that the static shell shares with a
 * page's Suspense hole: in `locale` when one is named (the shell's), else in
 * the chosen course's language.
 */
export const getTranslationsIn = (locale: InterfaceLang | undefined) =>
  locale ? getTranslations({ locale }) : getTranslations();
