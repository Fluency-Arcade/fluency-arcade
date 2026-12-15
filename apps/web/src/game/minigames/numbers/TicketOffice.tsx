"use client";

import { type DuelState, scoredPoints } from "@fluency-arcade/core/game/duel";
import {
  queueAt,
  travellerAt,
} from "@fluency-arcade/core/game/minigames/numbers/ticketOffice";
import { useTranslations } from "next-intl";

import { stikReaction } from "@/features/coach/stik";
import { Stik } from "@/features/coach/Stik.tsx";
import { ReadyStart } from "@/features/duel/ReadyStart";

import type { PlayAreaProps } from "../../types";
import { Hatch } from "./Hatch";
import { OfficeWorld, Queue, TravellerSprite } from "./OfficeWorld";
import { BlankTicket, Ticket } from "./Ticket";
import { ClosedOffice } from "./TicketGameOver";

import g from "@/features/duel/game.module.css";

import styles from "./ticketOffice.module.css";

/**
 * Ticket office (round 63, option B final): Numbers played at a station
 * ticket window. The scene through the window over the ticket printing
 * under it, from the ready screen (the shutter down) to the last round,
 * then the office closed as game over's picture over the shared panel.
 */
export function TicketOffice(props: PlayAreaProps) {
  return props.state.phase === "gameOver" ? (
    <ClosedOffice />
  ) : (
    <OpenOffice {...props} />
  );
}

/** The office from the ready screen to the last round. */
function OpenOffice({
  state,
  pack,
  fuseLit,
  onSubmit,
  onSpoken,
  onStart,
  ready,
}: PlayAreaProps) {
  const { round, phase, outcome, rounds, startedAt, stage, fxKey } = state;
  // The round's number, so each round's traveller and ticket are fresh.
  const roundNo = rounds.length - (outcome ? 1 : 0);
  const waiting = phase === "idle" || phase === "countdown";
  const stik = stikReaction(state, fuseLit);

  return (
    <div className={styles.office}>
      <div className={styles.scene}>
        <OfficeWorld
          shutter={waiting}
          className={phase === "countdown" ? styles.opening : ""}
          platform={
            <>
              {/* The travellers are dealt once the duel starts: the platform is empty behind the shutter until then. */}
              {!waiting && (
                <Queue travellers={queueAt(startedAt, roundNo, stage)} />
              )}
              {phase === "playing" && roundNo > 0 && (
                <span
                  key={`leaving-${String(roundNo)}`}
                  className={styles.leaving}
                >
                  <TravellerSprite
                    who={travellerAt(startedAt, roundNo - 1)}
                    face="walk"
                  />
                </span>
              )}
              {!waiting && (
                <Hatch
                  key={`hatch-${String(roundNo)}`}
                  state={state}
                  pack={pack}
                  fuseLit={fuseLit}
                  who={travellerAt(startedAt, roundNo)}
                  onSpoken={onSpoken}
                />
              )}
            </>
          }
          front={
            <>
              <span className={styles.stik}>
                <Stik key={fxKey} pose={stik.pose} reactMs={stik.reactMs} />
              </span>
              <Points state={state} />
            </>
          }
        />
        {phase === "idle" && <OfficeReady onStart={onStart} ready={ready} />}
        <SceneBands state={state} />
      </div>
      <div className={styles.strip}>
        <span className={styles.slot} aria-hidden="true" />
        {waiting ? (
          <BlankTicket />
        ) : (
          <Ticket
            round={round}
            roundNo={roundNo}
            phase={phase}
            outcome={outcome}
            onSubmit={onSubmit}
          />
        )}
      </div>
    </div>
  );
}

/** Over the closed shutter before the first round: START, with HOW TO PLAY under it. */
function OfficeReady({
  onStart,
  ready,
}: Pick<PlayAreaProps, "onStart" | "ready">) {
  return (
    <div className={styles.overlay}>
      <ReadyStart
        onStart={onStart}
        hintClassName={g.sceneHint}
        settings={ready}
      />
    </div>
  );
}

/** The points a served traveller brought, by them, with the combo. */
function Points({ state }: { state: DuelState }) {
  const t = useTranslations();

  const { phase, outcome, combo, fxKey } = state;

  if (phase !== "resolving" || outcome?.reason !== "correct") {
    return null;
  }

  return (
    <span key={fxKey} className={styles.points} aria-hidden="true">
      {t("pointsLabel", { points: scoredPoints(outcome) })}
      {combo > 1 && <small>{t("arcade.combo", { n: combo })}</small>}
    </span>
  );
}

/** Over the scene: the countdown as the shutter goes up, and RUSH HOUR when a stage is cleared. */
function SceneBands({ state }: { state: DuelState }) {
  const t = useTranslations();

  const { phase, count, outcome, stage } = state;
  const rush = phase === "resolving" && outcome?.stageCleared;

  return (
    <div className={g.countdownLive} role="status" aria-live="assertive">
      {phase === "countdown" && (
        <span className={styles.overlay}>
          <span key={count} className={g.countGo}>
            {count > 0 ? count : t("countdownGo")}
          </span>
        </span>
      )}
      {rush && (
        <span className={styles.rush}>
          <b>{t("numbers.rushHour")}</b>
          <span>{t("numbers.rushHourLine", { stage: stage + 1 })}</span>
        </span>
      )}
    </div>
  );
}
