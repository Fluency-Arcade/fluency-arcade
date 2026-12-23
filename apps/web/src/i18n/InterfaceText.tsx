import {
  type InterfaceLang,
  interfaceLangInfo,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import type { ReactNode } from "react";

import { HtmlLang } from "./HtmlLang";

/**
 * A screen in `lang` where it differs from the page's shell language: the
 * language step, in the player language, and a `/learn` page, in its
 * course's base language (ADR 0037). next-intl's provider sends the client
 * only that language's messages. In the shell's language the root layout
 * already has them, so nothing is sent twice. Another language's screen sits
 * in a box-less element that names its language, direction and word break
 * from the server's HTML on, so nothing reflows when it hydrates; `HtmlLang`
 * then says it on `<html>` too.
 */
export async function InterfaceText({
  lang,
  children,
}: {
  lang: InterfaceLang;
  children: ReactNode;
}) {
  if (lang === (await getLocale())) {
    return children;
  }

  const { dir, wordBreak } = interfaceLangInfo(lang);

  return (
    <NextIntlClientProvider
      locale={lang}
      messages={await getMessages({ locale: lang })}
    >
      <HtmlLang lang={lang} />
      <div lang={lang} dir={dir} style={{ display: "contents", wordBreak }}>
        {children}
      </div>
    </NextIntlClientProvider>
  );
}
