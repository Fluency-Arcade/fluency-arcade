import {
  DEFAULT_INTERFACE_LANG,
  type InterfaceLang,
  interfaceLangInfo,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { ReactNode } from "react";

import { HtmlLang } from "./HtmlLang";
import { INTL_TIME_ZONE } from "./interfaceLang";

/**
 * Inside a page's Suspense hole: the screen in `lang`, the chosen course's
 * base language (ADR 0001) or, on the language step, the player language.
 * next-intl's provider sends the client only that language's messages. In
 * the default language the root layout's `ShellInterfaceText` already has
 * them, so nothing is sent twice. Another language's screen sits in a
 * box-less element that names its language, direction and word break from
 * the server's HTML on, so nothing reflows when it hydrates; `HtmlLang` then
 * says it on `<html>` too.
 */
export async function InterfaceText({
  lang,
  children,
}: {
  lang: InterfaceLang;
  children: ReactNode;
}) {
  if (lang === DEFAULT_INTERFACE_LANG) {
    return children;
  }

  const { dir, wordBreak } = interfaceLangInfo(lang);

  return (
    <NextIntlClientProvider
      locale={lang}
      messages={await getMessages({ locale: lang })}
      timeZone={INTL_TIME_ZONE}
    >
      <HtmlLang lang={lang} />
      <div lang={lang} dir={dir} style={{ display: "contents", wordBreak }}>
        {children}
      </div>
    </NextIntlClientProvider>
  );
}
