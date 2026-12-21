"use client";

import { backToReady } from "@fluency-arcade/core/game/back";
import { answerLang } from "@fluency-arcade/core/game/types";

import { useTopic } from "@/features/arcade/topicSetting";
import { DuelModeBar } from "@/features/duel/DuelModeBar";
import { KeyboardTip } from "@/features/duel/KeyboardTip.tsx";
import { ReadyLayer } from "@/features/duel/ReadyStart";
import { useKeyboardTip } from "@/features/duel/useKeyboardTip";
import { type MinigameScreenProps } from "@/game/types";
import { leavesOnEscape } from "@/lib/keys";
import { useEscape } from "@/lib/useEscape";

import { AvalancheScene } from "./AvalancheScene";
import { avalancheView } from "./avalancheView";
import { RaceBoard } from "./RaceBoard";
import { RaceGameOver } from "./RaceGameOver";
import { RaceGhost } from "./RaceGhost";
import { RaceHud } from "./RaceHud";
import { raceTextSetting } from "./raceTextSetting";
import { useChosenGrammar } from "./useChosenGrammar";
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
  const { point } = useChosenGrammar(pack);
  const stored = raceTextSetting.useValue();
  // A grammar point from a Learn page plays SENTENCES over the stored text and TOPIC (#1031).
  const text = point ? "sentences" : stored;
  const { topic } = useTopic("typing-race", pack, text);
  const { state, now, secondsSurvived, start, toReady, type, enter } = useRace(
    pack,
    difficulty,
    text,
    mix,
    point ? undefined : topic,
    point?.id,
  );
  const tip = useKeyboardTip(
    TYPES_ANSWERS,
    answerLang(pack.meta.target),
    start,
  );
  const { phase } = state;
  const avalanche = avalancheView(state, difficulty, now);

  useRaceSounds(state, avalanche.chase, now);
  // BACK steps back to the ready screen, and leaves from there.
  const back = backToReady(phase, Boolean(settings)) ? toReady : onMenu;

  useEscape(back, { enabled: leavesOnEscape(phase) });

  return (
    <main className={`${styles.screen} ${styles.arcadeScreen} ${r.screen}`}>
      <DuelModeBar onMenu={back} />
      <div className={styles.board}>
        {phase !== "gameOver" && (
          <>
            <RaceHud
              state={state}
              now={now}
              secondsSurvived={secondsSurvived}
            />
            <AvalancheScene {...avalanche} still={phase !== "playing"} />
          </>
        )}
        {phase === "idle" ? (
          <RaceGhost sentences={text === "sentences"} />
        ) : phase === "gameOver" ? (
          <RaceGameOver
            state={state}
            seconds={secondsSurvived}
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
        {phase === "idle" && (
          <ReadyLayer onStart={tip.onStart} settings={settings} />
        )}
      </div>
      <KeyboardTip language={tip.language} onDone={tip.close} />
    </main>
  );
}
