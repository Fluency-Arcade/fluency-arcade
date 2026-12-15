import { hasListeningSentences } from "@fluency-arcade/core/game/minigames/listening/listeningRounds";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "use-intl";

import { useSettings } from "@/features/settings/SettingsProvider";

import { ReadyChips } from "./ReadyChips";
import { textChip, useDifficultyChip, useDirectionChip } from "./useChips";

/** Each game's three how-to steps, by index. */
const STEP_INDEXES = [0, 1, 2] as const;

/** Typing race's chips: difficulty, and WORDS or SENTENCES. */
export function RaceChips() {
  const t = useTranslations();
  const { raceText, setRaceText } = useSettings();

  return (
    <ReadyChips
      chips={[
        useDifficultyChip("typing-race"),
        textChip(t, t("race.textLabel"), raceText, setRaceText),
      ]}
      steps={STEP_INDEXES.map((i) => t(`minigameInfo.typing-race.steps.${i}`))}
      rules={[t("minigameInfo.typing-race.rule")]}
    />
  );
}

/** Listening's chips: difficulty, and WORDS or SENTENCES where the pack has sentences for it. */
export function ListeningChips({ pack }: { pack: LanguagePack }) {
  const t = useTranslations();
  const { listeningText, setListeningText } = useSettings();
  const difficulty = useDifficultyChip("listening");

  return (
    <ReadyChips
      chips={
        hasListeningSentences(pack)
          ? [
              difficulty,
              textChip(
                t,
                t("listening.textLabel"),
                listeningText,
                setListeningText,
              ),
            ]
          : [difficulty]
      }
      // The phone's Listening still picks from four: its card's line says how it plays.
      steps={[
        t("listening.pickDescription", { language: pack.meta.target.name }),
      ]}
      rules={[]}
    />
  );
}

/** Wordbies' chips: difficulty and direction. */
export function WordbiesChips({ pack }: { pack: LanguagePack }) {
  const t = useTranslations();

  return (
    <ReadyChips
      chips={[useDifficultyChip("wordbies"), useDirectionChip(pack)]}
      steps={STEP_INDEXES.map((i) => t(`wordbies.howTo.steps.${i}`))}
      rules={[t("wordbies.howTo.rule")]}
    />
  );
}
