"use client";

import type { DuelState } from "@fluency-arcade/core/game/duel";
import { useTranslations } from "next-intl";
import { useEffect, useEffectEvent } from "react";

import type { PlayAreaProps } from "../../types";
import { DanceAnswer } from "./DanceAnswer";
import { DanceNote } from "./DanceNote";
import { DanceScene } from "./DanceScene";
import { ListeningReplay, useReplayKeys } from "./ListeningReplay";
import { useBeatLoop } from "./useBeatLoop";
import { useSpokenWord } from "./useSpokenWord";

import g from "@/features/duel/game.module.css";

import d from "./danceOff.module.css";

/** The drum loop (`DRUM_LOOP`), rendered by `pnpm --filter @fluency-arcade/web beat`. */
const BEAT_SRC = "/sounds/beat.wav";

/**
 * Listening, played as Dance-off (#827, round 62 option A, boards Dn62F*):
 * the disco floor over REPLAY, SLOWER and the answer row, with the drum
 * loop on while a round runs. The floor also holds the countdown, and is
 * game over's picture. The answer row, four meanings to pick or a sentence's
 * tiles to build by the difficulty (#1250), shows from the ready screen,
 * greyed out with the controls, so nothing moves on START.
 */
export function ListeningPlayArea(props: PlayAreaProps) {
  const { state, onSubmit } = props;
  const { phase, rounds, outcome, round } = state;
  const live = phase === "playing" || phase === "resolving";
  // The round's number, so each round is said afresh and its box starts empty.
  const roundNo = rounds.length - (outcome ? 1 : 0);

  const { ref: beatRef, setCalling } = useBeatLoop(live, state.fuseMs);

  return (
    <div
      className={`${d.floor} ${phase === "gameOver" ? d.floorOver : live ? "" : d.floorReady} ${phase === "gameOver" ? "" : d.floorBuild}`}
    >
      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- a drum loop: no words to caption. */}
      <audio ref={beatRef} src={BEAT_SRC} loop preload="auto" />
      {live ? (
        <DanceRound key={roundNo} {...props} onCalling={setCalling} />
      ) : (
        <>
          <DanceScene
            state={state}
            overlay={phase === "countdown" && <DanceOverlay state={state} />}
          />
          {phase !== "gameOver" && <ReadyControls state={state} />}
        </>
      )}
      {phase !== "gameOver" && (
        <DanceAnswer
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
function ReadyControls({ state }: { state: DuelState }) {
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
      <DanceNote state={state} />
    </>
  );
}

/**
 * One round on the floor: Boom calls it (REPLAY and SLOWER, or Space and
 * S, call it again, except at HARD, where it is said once and they stay
 * greyed in place), the note hops, the outcome shows. Mounted once per round.
 */
function DanceRound({
  state,
  fuseLit,
  onSpoken,
  onCalling,
}: PlayAreaProps & {
  /** Boom starts or stops calling: the beat pauses under the call. */
  onCalling: (calling: boolean) => void;
}) {
  const { round, phase } = state;
  const live = phase === "playing";
  const { speaking, say, saySlower, voiceless } = useSpokenWord(
    round.prompt,
    onSpoken,
  );

  // Nothing is typed, so S is always free for SLOWER.
  // At HARD they are still swallowed, saying nothing, so Space never presses the focused tile.
  useReplayKeys(
    live,
    round.saidOnce ? silent : say,
    round.saidOnce ? silent : saySlower,
    "always",
  );
  const callingFromEffect = useEffectEvent(onCalling);

  useEffect(() => callingFromEffect(speaking), [speaking]);

  return (
    <>
      <DanceScene state={state} calling={speaking} fuseLit={fuseLit} />
      <ListeningReplay
        prompt={round.prompt}
        speaking={speaking}
        voiceless={voiceless}
        live={live}
        saidOnce={round.saidOnce}
        say={say}
        saySlower={saySlower}
      />
      <DanceNote state={state} />
    </>
  );
}

/** Over the floor before the first round: 3 · 2 · 1 · GO! (START is the duel's ready layer, over the board.) */
function DanceOverlay({ state }: { state: DuelState }) {
  const t = useTranslations();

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
