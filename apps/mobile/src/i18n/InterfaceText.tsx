import { de } from "@fluency-arcade/core/i18n/de";
import {
  en,
  type InterfaceText as Messages,
} from "@fluency-arcade/core/i18n/en";
import { es } from "@fluency-arcade/core/i18n/es";
import { fr } from "@fluency-arcade/core/i18n/fr";
import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import { ja } from "@fluency-arcade/core/i18n/ja";
import { ko } from "@fluency-arcade/core/i18n/ko";
import { pl } from "@fluency-arcade/core/i18n/pl";
import { zh } from "@fluency-arcade/core/i18n/zh";
import type { ReactNode } from "react";
import { IntlProvider } from "use-intl";

/** Every interface language's messages, the same files as the web's (ADR 0037). */
const MESSAGES: Record<InterfaceLang, Messages> = {
  en,
  es,
  fr,
  pl,
  de,
  ja,
  ko,
  zh,
};

/**
 * Its children's interface text in `lang`: the chosen course's base
 * language (ADR 0001) or, on the language step, the player language.
 */
export function InterfaceText({
  lang,
  children,
}: {
  lang: InterfaceLang;
  children: ReactNode;
}) {
  return (
    <IntlProvider locale={lang} messages={MESSAGES[lang]} timeZone="UTC">
      {children}
    </IntlProvider>
  );
}
