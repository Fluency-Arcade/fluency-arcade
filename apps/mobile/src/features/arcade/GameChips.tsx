import { RACE_TEXTS } from "@fluency-arcade/core/config/game";
import { hasListeningSentences } from "@fluency-arcade/core/game/minigames/listening/listeningRounds";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "use-intl";

import { useSettings } from "@/features/settings/SettingsProvider";

import { ReadyChips } from "./ReadyChips";
import {
  textSetting,
  useDifficultyChip,
  useDirectionSetting,
} from "./useChips";

/** Each game's three how-to steps, by index. */
const STEP_INDEXES = [0, 1, 2] as const;

/** Typing race's row: difficulty, and WORDS or SENTENCES in SETTINGS. */
export function RaceChips() {
  const t = useTranslations();
  const { raceText, setRaceText } = useSettings();

  return (
    <ReadyChips
      difficulty={useDifficultyChip("typing-race")}
      settings={[
        textSetting(t, t("race.textLabel"), {
          value: raceText,
          set: setRaceText,
          open: RACE_TEXTS,
        }),
      ]}
      steps={STEP_INDEXES.map((i) => t(`race.appSteps.${i}`))}
      rules={[t("race.appRule")]}
    />
  );
}

/**
 * Listening's row: difficulty, and WORDS or SENTENCES in SETTINGS. A pack
 * without sentences for it plays WORDS, with SENTENCES greyed.
 */
export function ListeningChips({ pack }: { pack: LanguagePack }) {
  const t = useTranslations();
  const { listeningText, setListeningText } = useSettings();
  const sentences = hasListeningSentences(pack);

  return (
    <ReadyChips
      difficulty={useDifficultyChip("listening")}
      settings={[
        textSetting(t, t("listening.textLabel"), {
          value: sentences ? listeningText : "words",
          set: setListeningText,
          open: sentences ? RACE_TEXTS : ["words"],
        }),
      ]}
      // The phone's Listening still picks from four: its card's line says how it plays.
      steps={[
        t("listening.pickDescription", { language: pack.meta.target.name }),
      ]}
      rules={[]}
    />
  );
}

/**
 * Ticket office's row: difficulty and ? alone, as there is no ANSWER BY on
 * the app yet (#1038). Its HOW TO PLAY is the web's, answers only typed.
 */
export function NumbersChips() {
  const t = useTranslations();

  return (
    <ReadyChips
      difficulty={useDifficultyChip("numbers")}
      settings={[]}
      steps={STEP_INDEXES.map((i) =>
        i === 1
          ? t("numbers.appTypeStep")
          : t(`minigameInfo.numbers.steps.${i}`),
      )}
      rules={[t("numbers.appRule")]}
    />
  );
}

/** Wordbies' row: difficulty, and direction in SETTINGS. */
export function WordbiesChips({ pack }: { pack: LanguagePack }) {
  const t = useTranslations();

  return (
    <ReadyChips
      difficulty={useDifficultyChip("wordbies")}
      settings={[useDirectionSetting(pack)]}
      steps={STEP_INDEXES.map((i) => t(`wordbies.howTo.steps.${i}`))}
      rules={[t("wordbies.howTo.rule")]}
    />
  );
}
