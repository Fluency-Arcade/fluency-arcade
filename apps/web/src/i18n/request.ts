import { courseLang } from "@fluency-arcade/core/i18n/courseLang";
import type { InterfaceText } from "@fluency-arcade/core/i18n/en";
import {
  type InterfaceLang,
  isInterfaceLang,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { getRequestConfig } from "next-intl/server";

import { readChosenPack } from "@/features/language/server/chosenPack";

import { INTL_TIME_ZONE } from "./interfaceLang";

/** Each interface language's messages, loaded only when that language is shown. */
const MESSAGES: Record<InterfaceLang, () => Promise<InterfaceText>> = {
  en: async () => (await import("@fluency-arcade/core/i18n/en")).en,
  es: async () => (await import("@fluency-arcade/core/i18n/es")).es,
  fr: async () => (await import("@fluency-arcade/core/i18n/fr")).fr,
  pl: async () => (await import("@fluency-arcade/core/i18n/pl")).pl,
  ja: async () => (await import("@fluency-arcade/core/i18n/ja")).ja,
  ko: async () => (await import("@fluency-arcade/core/i18n/ko")).ko,
};

/**
 * next-intl's request config. Unless a language is asked for by name, the
 * interface is in the chosen course's base language, read from the `wd-pack`
 * cookie (ADR 0001, ADR 0037), so only a page's Suspense hole may ask without
 * one. The static shell and pages outside a course ask for the default
 * language by name (`getShellTranslations`), which reads no cookie and keeps
 * them static; the language step asks for the player language.
 */
export default getRequestConfig(async ({ locale }) => {
  const lang = isInterfaceLang(locale)
    ? locale
    : courseLang(await readChosenPack());

  return {
    locale: lang,
    messages: await MESSAGES[lang](),
    timeZone: INTL_TIME_ZONE,
  };
});
