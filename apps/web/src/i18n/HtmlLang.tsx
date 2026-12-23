"use client";

import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import { useLayoutEffect } from "react";

/**
 * Sets `<html lang>` to the interface language while a screen in another
 * language than the page's shell is shown (`InterfaceText`), and gives the
 * shell's back when it goes. A layout effect: its cleanup runs before the
 * root layout's own update, so a page in another shell (a course in another
 * language, chosen on the language step) keeps the `lang` its layout sets.
 */
export function HtmlLang({ lang }: { lang: InterfaceLang }) {
  useLayoutEffect(() => {
    const html = document.documentElement;
    const shell = html.lang;

    html.lang = lang;

    return () => {
      html.lang = shell;
    };
  }, [lang]);

  return null;
}
