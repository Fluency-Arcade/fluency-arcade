import { FUSE_SEGMENTS } from "@fluency-arcade/core/config/game";
import { timeBarLit } from "@fluency-arcade/core/game/minigames/typing-race/race";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { Screen } from "@/components/Screen";
import { PixelButton } from "@/components/ui/PixelButton";
import { RaceChips } from "@/features/arcade/GameChips";
import { DuelFrame } from "@/features/duel/DuelFrame";
import { FuseBar } from "@/features/duel/FuseBar";
import { useSettings } from "@/features/settings/SettingsProvider";

import { RaceBoard } from "./RaceBoard";
import { RaceGameOver } from "./RaceGameOver";
import { RaceHud } from "./RaceHud";
import { useRace } from "./useRace";
import { useRaceSounds } from "./useRaceSounds";

/**
 * A Typing race run in the duel frame: the HUD and the time bar, then
 * START over its settings chips, the page of text, or game over. The
 * run counts in the account's word history and best scores.
 */
export function RaceScreen({
  pack,
  difficulty,
  onBack,
}: {
  pack: LanguagePack;
  difficulty: Difficulty;
  onBack: () => void;
}) {
  const t = useTranslations();
  const { raceText } = useSettings();
  const { state, secondsLeft, start, type, enter } = useRace(
    pack,
    difficulty,
    raceText,
  );
  const { phase } = state;
  const lit =
    phase === "playing"
      ? timeBarLit(secondsLeft * 1000)
      : phase === "gameOver"
        ? 0
        : FUSE_SEGMENTS;

  useRaceSounds(state, lit);

  return (
    <Screen>
      <DuelFrame name={t("race.appName")} onBack={onBack}>
        <RaceHud state={state} secondsLeft={secondsLeft} />
        <View style={styles.timeBar}>
          <FuseBar lit={lit} />
        </View>
        {phase === "idle" ? (
          <View style={styles.ready}>
            <PixelButton
              label={t("start")}
              onPress={start}
              style={styles.start}
              labelStyle={styles.startLabel}
            />
            <RaceChips />
          </View>
        ) : phase === "gameOver" ? (
          <RaceGameOver state={state} pack={pack} onStart={start} />
        ) : (
          <RaceBoard
            state={state}
            pack={pack}
            text={raceText}
            onType={type}
            onEnter={enter}
          />
        )}
      </DuelFrame>
    </Screen>
  );
}

const styles = StyleSheet.create({
  timeBar: { alignItems: "center", paddingBottom: 6 },
  ready: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 22,
    paddingHorizontal: 16,
  },
  // Not full-width: the button is as wide as its word needs.
  start: { minWidth: 180, minHeight: 60 },
  startLabel: { fontSize: 28, letterSpacing: 3 },
});
