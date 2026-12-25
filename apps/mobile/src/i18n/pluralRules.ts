import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import * as de from "@formatjs/intl-pluralrules/locale-data/de.js";
import * as en from "@formatjs/intl-pluralrules/locale-data/en.js";
import * as es from "@formatjs/intl-pluralrules/locale-data/es.js";
import * as fr from "@formatjs/intl-pluralrules/locale-data/fr.js";
import * as ja from "@formatjs/intl-pluralrules/locale-data/ja.js";
import * as ko from "@formatjs/intl-pluralrules/locale-data/ko.js";
import * as pl from "@formatjs/intl-pluralrules/locale-data/pl.js";
import * as zh from "@formatjs/intl-pluralrules/locale-data/zh.js";

/**
 * Each interface language's plural rules for the `Intl.PluralRules`
 * polyfill, which take effect as they are imported (before or after the
 * polyfill: it picks up rules loaded first). Keyed by every interface
 * language, so a new one fails the type check until its rules are added;
 * without them the polyfill would quietly use English rules.
 */
export const PLURAL_RULES: Record<InterfaceLang, object> = {
  en,
  es,
  fr,
  pl,
  de,
  ja,
  ko,
  zh,
};
