/**
 * Whether the device can speak a language: plain functions with no browser or
 * device calls, so they can be tested with `node --test`. The browser's
 * `SpeechSynthesisVoice` fits `VoiceLike`; the mobile app maps the device's
 * voices onto it. Which voice says a word is the device's own choice for the
 * language (#838): a saying sets only its language, never a voice.
 */
export interface VoiceLike {
  /** A BCP 47 tag such as "es-ES"; some browsers write "es_ES". */
  lang: string;
}

const primaryOf = (lang: string) =>
  lang.replace(/_/g, "-").toLowerCase().split("-")[0];

/** Whether any of the device's voices speaks the pack's target language (its `code`), in any region. */
export function speaksLanguage(
  voices: readonly VoiceLike[],
  code: string,
): boolean {
  return voices.some((v) => primaryOf(v.lang) === primaryOf(code));
}
