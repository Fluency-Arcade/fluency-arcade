import { AVALANCHE, RACE_TEXTS } from "@fluency-arcade/core/config/game";
import { hasListeningSentences } from "@fluency-arcade/core/game/minigames/listening/listeningRounds";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "use-intl";

import { useSettings } from "@/features/settings/SettingsProvider";

import { ReadyChips } from "./ReadyChips";
import {
  type GameSetting,
  textSetting,
  useDifficultyChip,
  useDirectionSetting,
  useTopicSetting,
} from "./useChips";

/** Each game's three how-to steps, by index. */
const STEP_INDEXES = [0, 1, 2] as const;

/** The settings a game's pop-up shows: TOPIC is left out (null) for a pack with no topics. */
const shown = (settings: readonly (GameSetting | null)[]): GameSetting[] =>
  settings.filter((setting) => setting != null);

/** Avalanche run's row: difficulty, and WORDS or SENTENCES and TOPIC in SETTINGS. Its HOW TO PLAY is the web's. */
export function RaceChips({ pack }: { pack: LanguagePack }) {
  const t = useTranslations();
  const { raceText, setRaceText } = useSettings();
  const topic = useTopicSetting("typing-race", pack, raceText);

  return (
    <ReadyChips
      difficulty={useDifficultyChip("typing-race")}
      settings={shown([
        textSetting(t, t("race.textLabel"), {
          value: raceText,
          set: setRaceText,
          open: RACE_TEXTS,
        }),
        topic,
      ])}
      steps={STEP_INDEXES.map((i) => t(`minigameInfo.typing-race.steps.${i}`))}
      rules={[
        // The rule names the time between the run's checkpoints.
        t("minigameInfo.typing-race.rule", {
          seconds: AVALANCHE.checkpointEveryMs / 1000,
        }),
      ]}
    />
  );
}

/**
 * Dance-off's row: difficulty, and WORDS or SENTENCES and TOPIC in
 * SETTINGS. A pack without sentences for it plays WORDS, with SENTENCES
 * greyed. Its HOW TO PLAY is the web's, answers only typed.
 */
export function ListeningChips({ pack }: { pack: LanguagePack }) {
  const t = useTranslations();
  const { listeningText, setListeningText } = useSettings();
  const sentences = hasListeningSentences(pack);
  const played = sentences ? listeningText : "words";
  const topic = useTopicSetting("listening", pack, played);

  return (
    <ReadyChips
      difficulty={useDifficultyChip("listening")}
      settings={shown([
        textSetting(t, t("listening.textLabel"), {
          value: played,
          set: setListeningText,
          open: sentences ? RACE_TEXTS : ["words"],
        }),
        topic,
      ])}
      steps={STEP_INDEXES.map((i) =>
        i === 1
          ? t("danceOff.appTypeStep")
          : t(`minigameInfo.listening.steps.${i}`),
      )}
      rules={[t("danceOff.appRule")]}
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

/** Wordbies' row: difficulty, and direction and TOPIC in SETTINGS. */
export function WordbiesChips({ pack }: { pack: LanguagePack }) {
  const t = useTranslations();

  return (
    <ReadyChips
      difficulty={useDifficultyChip("wordbies")}
      settings={shown([
        useDirectionSetting(pack),
        useTopicSetting("wordbies", pack, "words"),
      ])}
      steps={STEP_INDEXES.map((i) => t(`wordbies.howTo.steps.${i}`))}
      rules={[t("wordbies.howTo.rule")]}
    />
  );
}
