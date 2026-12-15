import { speaksLanguage } from "@fluency-arcade/core/features/sound/voices";
import { getAvailableVoicesAsync } from "expo-speech";
import { use } from "react";

async function readLanguages(): Promise<{ lang: string }[]> {
  try {
    return (await getAvailableVoicesAsync()).map((v) => ({ lang: v.language }));
  } catch {
    // The device can't list its voices: none speaks, so Listening has no card.
    return [];
  }
}

/** The languages of the device's own Apple or Google voices, asked once as the app opens. */
const languages = readLanguages();

/** Whether a voice on the device speaks this language, which Listening needs; suspends until the voices are known. */
export function useSpeaks(code: string): boolean {
  return speaksLanguage(use(languages), code);
}
