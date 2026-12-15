"use client";

import { missesOf, padScore } from "@fluency-arcade/core/game/duel";
import { numberKindOf } from "@fluency-arcade/core/game/minigames/numbers/numberPrompts";
import type { PlayedRound } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";
import { type ReactNode, useId } from "react";

import { LangSpan, wordBreakStyle } from "@/components/LangSpan";
import { Stik } from "@/features/coach/Stik.tsx";
import { GameOverPanel } from "@/features/duel/GameOverPanel";
import { CrossIcon, TickIcon } from "@/features/duel/ReviewIcons";
import type { ArcadeGameOverProps } from "@/game/types";

import { OfficeWorld } from "./OfficeWorld";

import o from "@/features/duel/gameOver.module.css";

import styles from "./ticketOffice.module.css";

/** Rounds as review rows: what the traveller said, then `mark`, the kind and the answer. */
function TicketRows({
  rounds,
  mark,
}: {
  rounds: PlayedRound[];
  mark: ReactNode;
}) {
  const t = useTranslations();

  return (
    <ol className={o.list}>
      {/* Index keys: the list is fixed at game over. */}
      {rounds.map(({ round }, i) => (
        <li key={i} className={o.row}>
          <LangSpan
            t={round.prompt}
            className={o.asked}
            style={wordBreakStyle(round.prompt)}
          />
          <span className={`${o.line} ${o.answer}`}>
            {mark}
            <span className={styles.reviewKind}>
              {t(`numbers.kinds.${numberKindOf(round)}`)}
            </span>
            <LangSpan t={round.reveal} />
          </span>
        </li>
      ))}
    </ol>
  );
}

/** NO TICKET, the travellers who left without one, then SERVED folded away. */
function TicketReview({ rounds }: { rounds: PlayedRound[] }) {
  const t = useTranslations();
  const headingId = useId();

  const misses = missesOf(rounds);
  const served = rounds.filter((r) => r.reason === "correct");

  return (
    <section className={o.review} aria-labelledby={headingId}>
      <h2 id={headingId} className={o.heading}>
        {t("numbers.noTicket", { n: misses.length })}
      </h2>
      <TicketRows rounds={misses} mark={<CrossIcon />} />
      {served.length > 0 && (
        <details className={styles.served}>
          <summary className={`${o.heading} ${styles.servedHeading}`}>
            {t("numbers.served", { n: served.length })}
          </summary>
          <TicketRows rounds={served} mark={<TickIcon />} />
        </details>
      )}
    </section>
  );
}

/**
 * Ticket office's game over (round 63, `Tk63BFOver*`): the shutter comes down
 * with Stik wincing at the counter, then the shared game over with SCORE ·
 * SERVED, NO TICKET and SERVED.
 */
export function TicketGameOver({
  state,
  pack,
  onStart,
  coach,
  nudge,
}: ArcadeGameOverProps) {
  const t = useTranslations();

  const served = state.rounds.length - missesOf(state.rounds).length;

  return (
    <>
      <div className={`${styles.scene} ${styles.closed}`} aria-hidden="true">
        <OfficeWorld
          shutter
          platform={null}
          front={
            <span className={styles.stik}>
              <Stik pose="miss" />
            </span>
          }
        />
      </div>
      <GameOverPanel
        state={state}
        pack={pack}
        onStart={onStart}
        coach={coach}
        nudge={nudge}
        result={
          <>
            {t("numbers.result", { score: padScore(state.score), served })}
            {state.newBest && <span className={o.newBest}>{t("newBest")}</span>}
          </>
        }
        review={
          state.rounds.length > served && <TicketReview rounds={state.rounds} />
        }
      />
    </>
  );
}
