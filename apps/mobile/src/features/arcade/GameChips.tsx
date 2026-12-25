import { AVALANCHE } from "@fluency-arcade/core/config/game";
import {
  wordbiesHowToSteps,
  wordbiesMode,
} from "@fluency-arcade/core/features/wordbies/wordbiesMode";
import { danceHowToSteps } from "@fluency-arcade/core/game/minigames/listening/danceOffRounds";
import { ticketHowToSteps } from "@fluency-arcade/core/game/minigames/numbers/ticketOffice";
import type { MinigameOptions } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "use-intl";

import { useSettings } from "@/features/settings/SettingsProvider";

import { ReadyChips } from "./ReadyChips";
import { useDifficultyChip, useLanguageChip } from "./useChips";

/** Avalanche run's three how-to steps, by index. */
const STEP_INDEXES = [0, 1, 2] as const;

/** Avalanche run's row: difficulty; it plays sentences only (#1218), from the arcade's words (#1247). Its HOW TO PLAY is the web's. */
export function RaceChips() {
  const t = useTranslations();

  return (
    <ReadyChips
      difficulty={useDifficultyChip("typing-race")}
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
 * Dance-off's row: difficulty, which sets how it is played (#1251). Its HOW TO PLAY is the web's steps at that difficulty (`opts`),
 * with the app's rule, which has no keys.
 */
export function ListeningChips({
  pack,
  opts,
}: {
  pack: LanguagePack;
  opts: MinigameOptions;
}) {
  const t = useTranslations();

  return (
    <ReadyChips
      difficulty={useDifficultyChip("listening")}
      steps={danceHowToSteps(pack, opts).map((key) => t(key))}
      rules={[t("danceOff.appRule")]}
    />
  );
}

/**
 * Ticket office's row: difficulty, which sets how it is answered (#1248).
 * Its HOW TO PLAY is the web's steps at that difficulty,
 * with the app's rule, which has no keys.
 */
export function NumbersChips() {
  const t = useTranslations();
  const difficulty = useSettings().difficultyFor("numbers");

  return (
    <ReadyChips
      difficulty={useDifficultyChip("numbers")}
      steps={ticketHowToSteps(difficulty).map((key) => t(key))}
      rules={[t("numbers.appRule")]}
    />
  );
}

/**
 * Wordbies' row: difficulty, which sets how it is played, and the language
 * answered in (#1253). Its HOW TO PLAY is the web's steps at that
 * difficulty, in words: the app's steps have no pictures.
 */
export function WordbiesChips({ pack }: { pack: LanguagePack }) {
  const t = useTranslations();
  const difficulty = useSettings().difficultyFor("wordbies");

  return (
    <ReadyChips
      difficulty={useDifficultyChip("wordbies")}
      language={useLanguageChip(pack)}
      steps={wordbiesHowToSteps(wordbiesMode(difficulty)).map((key) => t(key))}
      rules={[t("wordbies.howTo.rule")]}
    />
  );
}
