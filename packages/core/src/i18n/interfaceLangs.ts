type InterfaceLangInfo = {
  /** The language's name in its own language, as I SPEAK shows it. */
  ownName: string;
  dir: "ltr" | "rtl";
  /** Korean keeps its words whole when a line wraps. */
  wordBreak: "normal" | "keep-all";
  /** The locale its short dates are written in, when not its own code: English dates read day first ("24 DEC"). */
  dateLocale?: string;
};

/**
 * The **interface languages**: each one has a messages file
 * (`src/i18n/<code>.ts`) and is a **player language** a player can speak.
 * Inside a course the interface is in the course's base language (ADR 0001,
 * ADR 0037).
 */
const INTERFACE_LANGS = {
  en: {
    ownName: "English",
    dir: "ltr",
    wordBreak: "normal",
    dateLocale: "en-GB",
  },
  es: { ownName: "Español", dir: "ltr", wordBreak: "normal" },
  fr: { ownName: "Français", dir: "ltr", wordBreak: "normal" },
  pl: { ownName: "Polski", dir: "ltr", wordBreak: "normal" },
  de: { ownName: "Deutsch", dir: "ltr", wordBreak: "normal" },
  ja: { ownName: "日本語", dir: "ltr", wordBreak: "normal" },
  zh: { ownName: "中文", dir: "ltr", wordBreak: "normal" },
  ko: { ownName: "한국어", dir: "ltr", wordBreak: "keep-all" },
} as const satisfies Record<string, InterfaceLangInfo>;

export type InterfaceLang = keyof typeof INTERFACE_LANGS;

/** Every interface language, in the order I SPEAK lists them. */
export const INTERFACE_LANG_CODES = Object.keys(
  INTERFACE_LANGS,
) as InterfaceLang[];

/** The interface outside a course (the static shell, privacy, terms, credits, error pages), and the player language when nothing names another. */
export const DEFAULT_INTERFACE_LANG: InterfaceLang = "en";

/** Whether a language (BCP-47 code) has interface text. */
export const isInterfaceLang = (code: unknown): code is InterfaceLang =>
  typeof code === "string" && Object.hasOwn(INTERFACE_LANGS, code);

/** An interface language's name, direction, word break and date locale. */
export const interfaceLangInfo = (lang: InterfaceLang): InterfaceLangInfo =>
  INTERFACE_LANGS[lang];

/** A course's interface language: its base language; the default before a course is chosen. */
export const interfaceLangOf = (base: string | null): InterfaceLang =>
  isInterfaceLang(base) ? base : DEFAULT_INTERFACE_LANG;

/** The languages an `Accept-Language` header names, highest-ranked first. */
function acceptedLangs(acceptLanguage: string): string[] {
  return acceptLanguage
    .split(",")
    .map((part, i) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));

      return { tag, q: q == null ? 1 : Number(q.slice(2)), i };
    })
    .filter((l) => l.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i)
    .map((l) => l.tag);
}

/**
 * The **player language**: the one saved on the account (I SPEAK), else the
 * first of `langs` (BCP-47 tags or language codes, highest-ranked first, as a
 * browser or a phone lists them) that has interface text, else English.
 */
export function playerLangOf(
  saved: string | null,
  langs: readonly (string | null)[],
): InterfaceLang {
  if (isInterfaceLang(saved)) {
    return saved;
  }

  return (
    langs
      .map((tag) => tag?.split("-")[0]?.toLowerCase())
      .find(isInterfaceLang) ?? DEFAULT_INTERFACE_LANG
  );
}

/**
 * The web's **player language**: I SPEAK, else the browser's
 * `Accept-Language` (none, as for crawlers, is English).
 */
export const playerLang = (
  saved: string | null,
  acceptLanguage: string | null,
): InterfaceLang => playerLangOf(saved, acceptedLangs(acceptLanguage ?? ""));
