"use client";

import type { DuelState } from "@fluency-arcade/core/game/duel";
import type { AnswerBy } from "@fluency-arcade/core/game/types";
import { needsOwnKeyboard } from "@fluency-arcade/core/lib/script";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useEffectEvent } from "react";

import { useAnswerBy } from "@/features/arcade/answerSettings";
import { ReadyStart } from "@/features/duel/ReadyStart";

import type { PlayAreaProps } from "../../types";
import { DanceAnswer } from "./DanceAnswer";
import { DanceNote } from "./DanceNote";
import { DanceScene } from "./DanceScene";
import { ListeningReplay, useReplayKeys } from "./ListeningReplay";
import { useBeatLoop } from "./useBeatLoop";
import { useListeningText } from "./useListeningText";
import { useSpokenWord } from "./useSpokenWord";

import g from "@/features/duel/game.module.css";

import d from "./danceOff.module.css";

/** The drum loop (`DRUM_LOOP`), rendered by `pnpm --filter @fluency-arcade/web beat`. */
const BEAT_SRC = "/sounds/beat.wav";

/**
 * Listening, played as Dance-off (#827, round 62 option A, boards Dn62F*):
 * the disco floor over REPLAY, SLOWER, the answer box and ENTER, with the
 * drum loop on while a round runs. The floor also holds START and the
 * countdown, and is game over's picture. The answer box stays mounted from
 * the ready screen, where it and the controls are greyed out, to the last
 * round, so it keeps focus and a phone keyboard stays open.
 */
export function ListeningPlayArea(props: PlayAreaProps) {
  const { state, pack, onStart, ready, onSubmit } = props;
  // The duel deals by the same ANSWER BY (#839); its row shows from the ready screen.
  const answerBy = useAnswerBy(
    "listening",
    useListeningText("listening", pack),
  ).value;
  const { phase, rounds, outcome, round } = state;
  const live = phase === "playing" || phase === "resolving";
  // The round's number, so each round is said afresh and its box starts empty.
  const roundNo = rounds.length - (outcome ? 1 : 0);

  const { ref: beatRef, setCalling } = useBeatLoop(live, state.fuseMs);

  return (
    <div
      className={`${d.floor} ${phase === "gameOver" ? d.floorOver : live ? "" : d.floorReady} ${answerBy === "build" && phase !== "gameOver" ? d.floorBuild : ""}`}
    >
      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- a drum loop: no words to caption. */}
      <audio ref={beatRef} src={BEAT_SRC} loop preload="auto" />
      {live ? (
        <DanceRound
          key={roundNo}
          {...props}
          answerBy={answerBy}
          onCalling={setCalling}
        />
      ) : (
        <>
          <DanceScene
            state={state}
            overlay={
              phase !== "gameOver" && (
                <DanceOverlay state={state} onStart={onStart} ready={ready} />
              )
            }
          />
          {phase !== "gameOver" && (
            <ReadyControls state={state} answerBy={answerBy} />
          )}
        </>
      )}
      {phase !== "gameOver" && (
        <DanceAnswer
          answerBy={answerBy}
          round={round}
          roundNo={roundNo}
          phase={phase}
          outcome={outcome}
          onSubmit={onSubmit}
        />
      )}
    </div>
  );
}

/** Nothing is said before the first round. */
const silent = () => undefined;

/**
 * REPLAY, SLOWER and the note before the first round, greyed out and
 * disabled under the box, so the strip already holds the round's controls
 * and nothing moves on START (#823, round 64 way 1).
 */
function ReadyControls({
  state,
  answerBy,
}: {
  state: DuelState;
  answerBy: AnswerBy;
}) {
  return (
    <>
      <ListeningReplay
        prompt={state.round.prompt}
        speaking={false}
        voiceless={false}
        live={false}
        say={silent}
        saySlower={silent}
      />
      <DanceNote state={state} answerBy={answerBy} />
    </>
  );
}

/** One round on the floor: Boom calls the word (REPLAY and SLOWER call it again), the note hops, the outcome shows. Mounted once per round. */
function DanceRound({
  state,
  pack,
  onSpoken,
  onCalling,
  answerBy,
}: PlayAreaProps & {
  answerBy: AnswerBy;
  /** Boom starts or stops calling: the beat pauses under the call. */
  onCalling: (calling: boolean) => void;
}) {
  const { round, phase } = state;
  const live = phase === "playing";
  const { speaking, say, saySlower, voiceless } = useSpokenWord(
    round.prompt,
    pack.meta.target.voices,
    onSpoken,
  );

  // S is free for SLOWER unless it is a letter typed into the box.
  useReplayKeys(
    live,
    say,
    saySlower,
    answerBy !== "type" || needsOwnKeyboard(round.answerLang.script),
  );
  const callingFromEffect = useEffectEvent(onCalling);

  useEffect(() => callingFromEffect(speaking), [speaking]);

  return (
    <>
      <DanceScene state={state} calling={speaking} />
      <ListeningReplay
        prompt={round.prompt}
        speaking={speaking}
        voiceless={voiceless}
        live={live}
        say={say}
        saySlower={saySlower}
      />
      <DanceNote state={state} answerBy={answerBy} />
    </>
  );
}

/** Over the floor before the first round: START with the game's settings under it, then 3 · 2 · 1 · GO! */
function DanceOverlay({
  state,
  onStart,
  ready,
}: {
  state: DuelState;
  onStart: () => void;
  ready: ReactNode;
}) {
  const t = useTranslations();

  if (state.phase === "idle") {
    return (
      <div className={`${d.overlay} ${d.readyOverlay}`}>
        <ReadyStart
          onStart={onStart}
          hintClassName={g.sceneHint}
          settings={ready}
        />
      </div>
    );
  }

  return (
    <div className={d.overlay} role="status" aria-live="assertive">
      <span
        key={state.count}
        className={state.count > 0 ? g.countNumber : g.countGo}
      >
        {state.count > 0 ? state.count : t("countdownGo")}
      </span>
    </div>
  );
}
