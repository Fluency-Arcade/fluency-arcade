import { de } from "@fluency-arcade/core/i18n/de";
import { en, type InterfaceText } from "@fluency-arcade/core/i18n/en";
import { es } from "@fluency-arcade/core/i18n/es";
import { fr } from "@fluency-arcade/core/i18n/fr";
import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import { ja } from "@fluency-arcade/core/i18n/ja";
import { ko } from "@fluency-arcade/core/i18n/ko";
import { pl } from "@fluency-arcade/core/i18n/pl";
import { zh } from "@fluency-arcade/core/i18n/zh";
import { createTranslator } from "next-intl";

const messages: InterfaceText = en;

/** The interface text with its values filled in, as the page shows it, so a copy change can't break a test. */
export const t = createTranslator({ locale: "en", messages });

const MESSAGES: Record<InterfaceLang, InterfaceText> = {
  en,
  es,
  fr,
  pl,
  de,
  ja,
  ko,
  zh,
};

/** `t` in another interface language, for a page shown in it. */
export const textIn = (lang: InterfaceLang) =>
  createTranslator({ locale: lang, messages: MESSAGES[lang] });

/** Text matched literally inside a RegExp. */
export const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
