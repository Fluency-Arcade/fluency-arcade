"use client";

import { numberKindOf } from "@fluency-arcade/core/game/minigames/numbers/numberPrompts";
import type { Outcome, Phase, Round } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { ClockIcon, TickIcon } from "@/components/icons/MarkIcons";

import { ChoiceRow } from "../shared/ChoiceControls";
import { AnswerBoxes, Cells } from "./AnswerBoxes";

import g from "@/features/duel/game.module.css";

import styles from "./ticketOffice.module.css";

/** A ticket's number: the round's, from 01. */
const ticketNo = (roundNo: number) => String(roundNo + 1).padStart(2, "0");

/** The ticket's frame: its stub, the perforation, the body and the barcode. */
function TicketFrame({
  stub,
  no,
  ask,
  blank = false,
  className = "",
  children,
}: {
  stub: string;
  no: string;
  ask: string;
  blank?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`${styles.ticket} ${blank ? styles.blank : ""} ${className}`}
    >
      <span className={styles.stub}>
        <span className={styles.stubKind}>{stub}</span>
        <span className={styles.stubNo}>{no}</span>
      </span>
      <span className={styles.perf} aria-hidden="true" />
      <span className={styles.ticketBody}>
        <span className={styles.ticketAsk}>{ask}</span>
        {children}
      </span>
      <span className={styles.barcode} aria-hidden="true" />
    </div>
  );
}

/**
 * The ready screen's ticket in the printer: blank, ANSWER WHAT THEY ASK FOR,
 * with the boxes or, at EASY, the sample `round`'s four answers, blank
 * until the round starts (#1248), so the answer row follows the difficulty
 * and keeps its height.
 */
export function BlankTicket({ round }: { round: Round }) {
  const t = useTranslations();

  return (
    <TicketFrame
      stub={t("numbers.ticket")}
      no={t("numbers.ticketNo", { n: ticketNo(0) })}
      ask={t("numbers.readyAsk")}
      blank
    >
      {round.options ? (
        <Picks
          round={round}
          phase="idle"
          outcome={null}
          onSubmit={noAnswer}
          ready
        />
      ) : (
        <Cells kind="time" shown="" next={null} />
      )}
    </TicketFrame>
  );
}

/** The blank ticket takes no answer. */
const noAnswer = () => undefined;

/**
 * EASY's four answers of the round's kind, by tap or keys 1 to 4 (#839);
 * `ready`, the blank ready ticket's, four in one row as tall as the boxes at
 * every width, so stepping the difficulty moves nothing.
 */
function Picks({
  round,
  phase,
  outcome,
  onSubmit,
  ready = false,
}: {
  round: Round;
  phase: Phase;
  outcome: Outcome | null;
  onSubmit: (answer: string) => void;
  ready?: boolean;
}) {
  const t = useTranslations();

  return (
    <div
      role="group"
      aria-label={t(`numbers.answerLabel.${numberKindOf(round)}`)}
      className={styles.pickGroup}
    >
      <ChoiceRow
        round={round}
        phase={phase}
        outcome={outcome}
        onSubmit={onSubmit}
        className={`${g.choiceRow} ${g.choiceRowFour} ${styles.picks} ${ready ? styles.readyPicks : ""}`}
      />
    </div>
  );
}

/**
 * The round's ticket (round 63, `Tk63Tickets`): the stub shows the kind and
 * the ticket's number, the line the question, then the answer boxes, or
 * at EASY four answers (#1248). A right
 * answer prints it PAID and lifts it to the traveller; a miss makes it VOID,
 * with a tick and what it was under it, after TOO SLOW on a time-out (round 68).
 */
export function Ticket({
  round,
  roundNo,
  phase,
  outcome,
  onSubmit,
}: {
  round: Round;
  roundNo: number;
  phase: Phase;
  outcome: Outcome | null;
  onSubmit: (answer: string) => void;
}) {
  const t = useTranslations();

  const kind = numberKindOf(round);
  const result =
    outcome && phase !== "playing"
      ? outcome.reason === "correct"
        ? "paid"
        : "void"
      : null;

  return (
    <div className={styles.ticketSpot}>
      <TicketFrame
        stub={t(`numbers.kinds.${kind}`)}
        no={t("numbers.ticketNo", { n: ticketNo(roundNo) })}
        ask={t(`numbers.asks.${kind}`)}
        className={result === "paid" ? styles.lift : ""}
      >
        {round.options ? (
          <Picks
            round={round}
            phase={phase}
            outcome={outcome}
            onSubmit={onSubmit}
          />
        ) : (
          <AnswerBoxes
            round={round}
            roundNo={roundNo}
            phase={phase}
            outcome={outcome}
            onSubmit={onSubmit}
          />
        )}
        {/* The screen-reader line under the boxes says the outcome. */}
        {result && (
          <span
            className={`${styles.stamp} ${result === "void" ? styles.void : ""}`}
            aria-hidden="true"
          >
            {t(`numbers.${result}`)}
          </span>
        )}
      </TicketFrame>
      {result === "void" && (
        <span className={styles.itWas} aria-hidden="true">
          {outcome?.reason === "timeout" && (
            <span className={styles.tooSlow}>
              <ClockIcon className={styles.itWasIcon} />
              {t("tooSlowShort")}
            </span>
          )}
          <TickIcon className={styles.itWasIcon} />
          {t.rich("numbers.itWas", {
            answer: round.reveal.text,
            b: (chunks) => <b>{chunks}</b>,
          })}
        </span>
      )}
    </div>
  );
}
