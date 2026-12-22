import { courseLang } from "@fluency-arcade/core/i18n/courseLang";
import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";

/**
 * Whether a saved I SPEAK opens the language step: when the chosen course
 * isn't for the new language, and only from a screen still focused, as the
 * save may answer after the player has gone elsewhere (a link opened).
 */
export const opensLanguageStep = ({
  packId,
  lang,
  focused,
}: {
  packId: string;
  lang: InterfaceLang;
  focused: boolean;
}): boolean => focused && courseLang(packId) !== lang;
