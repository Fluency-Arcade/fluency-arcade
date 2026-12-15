"use client";

import { answerLang } from "@fluency-arcade/core/game/types";

import { DuelModeBar } from "@/features/duel/DuelModeBar";
import { KeyboardTip } from "@/features/duel/KeyboardTip.tsx";
import { useKeyboardTip } from "@/features/duel/useKeyboardTip";
import { type MinigameScreenProps } from "@/game/types";
import { leavesOnEscape } from "@/lib/keys";
import { useEscape } from "@/lib/useEscape";

import { AvalancheScene } from "./AvalancheScene";
import { avalancheView } from "./avalancheView";
import { RaceBoard } from "./RaceBoard";
import { RaceGameOver } from "./RaceGameOver";
import { RaceHud } from "./RaceHud";
import { RaceGhost, RaceReady } from "./RaceReady";
import { raceTextSetting } from "./raceTextSetting";
import { useRace } from "./useRace";
import { useRaceSounds } from "./useRaceSounds";

import styles from "@/features/duel/game.module.css";

import r from "./race.module.css";

/** Typing race types answers in the target language: its keyboard tip shows once before the first run. */
const TYPES_ANSWERS = { typesAnswers: true } as const;

/**
 * A Typing race run as Avalanche run (round 61, option A): BACK and sound in
 * the bar, then on the board the HUD, the snowy scene with Stik chased by
 * the wave, and the text under it; no name plate and no time bar.
 * Escape is BACK outside a live run.
 */
export function RaceScreen({
  pack,
  difficulty,
  mix,
  account,
  onMenu,
  onOpenSignIn,
  settings,
}: MinigameScreenProps) {
  const text = raceTextSetting.useValue();
  const { state, now, secondsLeft, start, type, enter } = useRace(
    pack,
    difficulty,
    text,
    mix,
  );
  const tip = useKeyboardTip(
    TYPES_ANSWERS,
    answerLang(pack.meta.target),
    start,
  );
  const { phase } = state;
  const avalanche = avalancheView(state, difficulty, now);

  useRaceSounds(state, secondsLeft);
  useEscape(onMenu, { enabled: leavesOnEscape(phase) });

  return (
    <main className={`${styles.screen} ${r.screen}`}>
      <DuelModeBar
        state={{ phase, fxKey: 0, dailyTotal: null }}
        stik={null}
        onMenu={onMenu}
      />
      <div className={styles.board}>
        {phase !== "gameOver" && (
          <>
            <RaceHud
              state={state}
              secondsLeft={secondsLeft}
              caught={avalanche.chase.caught}
            />
            <AvalancheScene {...avalanche} still={phase !== "playing"}>
              {phase === "idle" && (
                <RaceReady settings={settings} onStart={tip.onStart} />
              )}
            </AvalancheScene>
          </>
        )}
        {phase === "idle" ? (
          <RaceGhost sentences={text === "sentences"} />
        ) : phase === "gameOver" ? (
          <RaceGameOver
            state={state}
            caught={avalanche.chase.caught}
            pack={pack}
            signedIn={account.user != null}
            onStart={tip.onStart}
            onOpenSignIn={onOpenSignIn}
          />
        ) : (
          <RaceBoard
            state={state}
            pack={pack}
            text={text}
            onType={type}
            onEnter={enter}
          />
        )}
      </div>
      <KeyboardTip language={tip.language} onDone={tip.close} />
    </main>
  );
}
