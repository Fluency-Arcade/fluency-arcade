type InterfaceLangInfo = {
  /** The language's name in its own language, as I SPEAK shows it. */
  ownName: string;
  dir: "ltr" | "rtl";
  /** Korean keeps its words whole when a line wraps. */
  wordBreak: "normal" | "keep-all";
};

/**
 * The **interface languages**: each one has a messages file
 * (`src/i18n/<code>.ts`) and is a **player language** a player can speak.
 * Inside a course the interface is in the course's base language (ADR 0001,
 * ADR 0037).
 */
const INTERFACE_LANGS = {
  en: { ownName: "English", dir: "ltr", wordBreak: "normal" },
  es: { ownName: "Español", dir: "ltr", wordBreak: "normal" },
  fr: { ownName: "Français", dir: "ltr", wordBreak: "normal" },
  pl: { ownName: "Polski", dir: "ltr", wordBreak: "normal" },
  ja: { ownName: "日本語", dir: "ltr", wordBreak: "normal" },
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

/** An interface language's name, direction and word break. */
export const interfaceLangInfo = (lang: InterfaceLang): InterfaceLangInfo =>
  INTERFACE_LANGS[lang];

/** A course's interface language: its base language; the default before a course is chosen. */
export const interfaceLangOf = (base: string | null): InterfaceLang =>
  isInterfaceLang(base) ? base : DEFAULT_INTERFACE_LANG;

/** The interface languages an `Accept-Language` header names, highest-ranked first. */
function acceptedLangs(acceptLanguage: string): InterfaceLang[] {
  return acceptLanguage
    .split(",")
    .map((part, i) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));

      return {
        code: tag.split("-")[0]?.toLowerCase(),
        q: q == null ? 1 : Number(q.slice(2)),
        i,
      };
    })
    .filter((l) => l.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i)
    .map((l) => l.code)
    .filter(isInterfaceLang);
}

/**
 * The **player language**: the one saved on the account (I SPEAK), else the
 * browser's highest-ranked language that has interface text, else English
 * (no header, as for crawlers, or none with interface text).
 */
export function playerLang(
  saved: string | null,
  acceptLanguage: string | null,
): InterfaceLang {
  if (isInterfaceLang(saved)) {
    return saved;
  }

  return acceptedLangs(acceptLanguage ?? "").at(0) ?? DEFAULT_INTERFACE_LANG;
}
