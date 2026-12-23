import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import { getTranslations } from "next-intl/server";

/**
 * The translator of a server component that the language step or a `/learn`
 * page shares with course pages: in `locale` when one is named (that
 * screen's language), else in the page's shell language.
 */
export const getTranslationsIn = (locale: InterfaceLang | undefined) =>
  locale ? getTranslations({ locale }) : getTranslations();
