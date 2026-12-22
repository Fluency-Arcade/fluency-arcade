import { avalancheView } from "@fluency-arcade/core/game/minigames/typing-race/avalancheView";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

import { Screen } from "@/components/Screen";
import { RaceChips } from "@/features/arcade/GameChips";
import { ReadyLayer } from "@/features/arcade/ReadyLayer";
import { usePlayedTopic } from "@/features/arcade/useChips";
import { DuelFrame } from "@/features/duel/DuelFrame";
import { useGameBack } from "@/features/duel/useGameBack";
import { useSettings } from "@/features/settings/SettingsProvider";

import { AvalancheScene } from "./AvalancheScene";
import { RaceBoard } from "./RaceBoard";
import { RaceGameOver } from "./RaceGameOver";
import { RaceHud } from "./RaceHud";
import { RaceGhost } from "./RacePage";
import { useRace } from "./useRace";
import { useRaceSounds } from "./useRaceSounds";

/**
 * A Typing race run as Avalanche run (round 61 option A, in round 74's
 * frame): the HUD, the snowy scene with Stik chased by the wave, and the
 * text under it; START over its settings chips on the still scene before,
 * game over after. The run counts in the account's word history and best
 * scores. The frame scrolls when the keyboard leaves less than the scene's
 * least and two lines of text.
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
  const { state, now, secondsSurvived, start, toReady, type, enter } = useRace(
    pack,
    difficulty,
    raceText,
    usePlayedTopic("typing-race", pack, raceText),
  );
  const { phase } = state;
  const view = avalancheView(state, difficulty, now);

  useRaceSounds(state, view.chase, now);
  const { back, label } = useGameBack(phase, true, onBack, toReady);

  return (
    <Screen game>
      <DuelFrame
        onBack={back}
        backLabel={label}
        scroll={phase === "gameOver" ? "fixed" : "grow"}
      >
        <RaceHud state={state} now={now} secondsSurvived={secondsSurvived} />
        {phase === "gameOver" ? (
          <RaceGameOver
            state={state}
            seconds={secondsSurvived}
            pack={pack}
            onStart={start}
          />
        ) : (
          <AvalancheScene view={view} still={phase !== "playing"} />
        )}
        {phase === "idle" ? (
          <>
            <RaceGhost text={raceText} />
            <ReadyLayer onStart={start} settings={<RaceChips pack={pack} />} />
          </>
        ) : (
          phase !== "gameOver" && (
            <RaceBoard
              state={state}
              pack={pack}
              text={raceText}
              onType={type}
              onEnter={enter}
            />
          )
        )}
      </DuelFrame>
    </Screen>
  );
}
