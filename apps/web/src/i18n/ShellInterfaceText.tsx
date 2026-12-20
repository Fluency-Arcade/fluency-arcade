"use client";

import type { InterfaceText } from "@fluency-arcade/core/i18n/en";
import { DEFAULT_INTERFACE_LANG } from "@fluency-arcade/core/i18n/interfaceLangs";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";

import { INTL_TIME_ZONE } from "./interfaceLang";

/**
 * The interface text of the static shell (page fallbacks, error pages, pages
 * outside a course): the default language's messages, which the root layout
 * reads on the server. A client component because next-intl's server
 * provider would ask the request config for the chosen course, a cookie read
 * the static shell can't make. A screen in another language puts its own
 * over it (`InterfaceText`).
 */
export function ShellInterfaceText({
  messages,
  children,
}: {
  messages: InterfaceText;
  children: ReactNode;
}) {
  return (
    <NextIntlClientProvider
      locale={DEFAULT_INTERFACE_LANG}
      messages={messages}
      timeZone={INTL_TIME_ZONE}
    >
      {children}
    </NextIntlClientProvider>
  );
}
