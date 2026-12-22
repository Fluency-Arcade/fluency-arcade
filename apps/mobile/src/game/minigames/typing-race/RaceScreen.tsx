import { FUSE_SEGMENTS } from "@fluency-arcade/core/config/game";
import { timeBarLit } from "@fluency-arcade/core/game/minigames/typing-race/race";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { StyleSheet, View } from "react-native";

import { Screen } from "@/components/Screen";
import { RaceChips } from "@/features/arcade/GameChips";
import { ReadyLayer } from "@/features/arcade/ReadyLayer";
import { usePlayedTopic } from "@/features/arcade/useChips";
import { DuelFrame } from "@/features/duel/DuelFrame";
import { FuseBar } from "@/features/duel/FuseBar";
import { useGameBack } from "@/features/duel/useGameBack";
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
  const { raceText } = useSettings();
  const { state, secondsLeft, start, toReady, type, enter } = useRace(
    pack,
    difficulty,
    raceText,
    usePlayedTopic("typing-race", pack, raceText),
  );
  const { phase } = state;
  const lit =
    phase === "playing"
      ? timeBarLit(secondsLeft * 1000)
      : phase === "gameOver"
        ? 0
        : FUSE_SEGMENTS;

  useRaceSounds(state, lit);
  const { back, label } = useGameBack(phase, true, onBack, toReady);

  return (
    <Screen game>
      <DuelFrame onBack={back} backLabel={label}>
        <RaceHud state={state} secondsLeft={secondsLeft} />
        <View style={styles.timeBar}>
          <FuseBar lit={lit} />
        </View>
        {phase === "idle" ? (
          <>
            <View style={styles.idle} />
            <ReadyLayer onStart={start} settings={<RaceChips pack={pack} />} />
          </>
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
  // The board's room under the HUD, under the ready layer.
  idle: { flex: 1 },
});
