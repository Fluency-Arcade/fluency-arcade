"use client";

import {
  DEFAULT_INTERFACE_LANG,
  type InterfaceLang,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { useEffect } from "react";

/**
 * Sets `<html lang>` to the interface language while a screen in another
 * language is shown. The root layout is in the static shell, which can't
 * read the chosen course or the player language, so it says the default.
 */
export function HtmlLang({ lang }: { lang: InterfaceLang }) {
  useEffect(() => {
    const html = document.documentElement;

    html.lang = lang;

    return () => {
      html.lang = DEFAULT_INTERFACE_LANG;
    };
  }, [lang]);

  return null;
}
