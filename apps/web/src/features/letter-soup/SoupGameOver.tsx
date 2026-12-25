import { LETTER_SOUP_ID } from "@fluency-arcade/core/config/game";
import {
  afterTodaysBowl,
  bowlStreak,
  type SoupDays,
} from "@fluency-arcade/core/features/letter-soup/soupDaily";
import {
  foundWords,
  leftInPot,
} from "@fluency-arcade/core/features/letter-soup/soupRecord";
import type { SoupState } from "@fluency-arcade/core/features/letter-soup/soupRun";
import { missedStudyIds } from "@fluency-arcade/core/features/study/studySets";
import { padScore } from "@fluency-arcade/core/game/duel";
import type { PlayedRound } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { TickIcon } from "../../components/icons/MarkIcons";
import { LangSpan } from "../../components/LangSpan";
import { GameOverPanel } from "../duel/GameOverPanel";
import { SoupShare } from "./SoupShare";

import o from "../duel/gameOver.module.css";
import s from "./letterSoup.module.css";

/** Words, each with its meaning over it, in the shipped review list's rows: ticked when `found`, plain when left in the pot, where a tick read as a success (#1326). */
function WordRows({
  rounds,
  found = false,
}: {
  rounds: PlayedRound[];
  found?: boolean;
}) {
  return (
    <ol className={o.list}>
      {/* Index keys: the list is fixed at game over. */}
      {rounds.map(({ round }, i) => (
        <li key={i} className={o.row}>
          <LangSpan t={round.prompt} className={o.asked} />
          {found ? (
            <span className={`${o.line} ${o.answer}`}>
              <TickIcon className={o.icon} />
              <LangSpan t={round.reveal} />
            </span>
          ) : (
            <LangSpan
              t={round.reveal}
              className={`${o.answer} ${s.leftWord}`}
            />
          )}
        </li>
      ))}
    </ol>
  );
}

/** The words left at each TIME UP, then the ones found, folded away. */
function Review({ state }: { state: SoupState }) {
  const t = useTranslations();
  const headingId = useId();

  const left = leftInPot(state);
  const found = foundWords(state);

  return (
    <section className={o.review} aria-labelledby={headingId}>
      <h2 id={headingId} className={o.heading}>
        {t("letterSoup.leftInPot", { n: left.length })}
      </h2>
      <WordRows rounds={left} />
      {found.length > 0 && (
        <details className={s.foundList}>
          <summary className={`${o.heading} ${s.foundHeading}`}>
            {t("letterSoup.found", { n: found.length })}
          </summary>
          <WordRows rounds={found} found />
        </details>
      )}
    </section>
  );
}

/**
 * Under the score, in one row whose room every game over keeps, so START
 * never moves: after TODAY'S BOWL the bowl streak, DAY n, and SHARE; after
 * an ordinary run the pack's game-over phrase.
 */
function DayRow({
  state,
  pack,
  days,
}: {
  state: SoupState;
  pack: LanguagePack;
  days: SoupDays;
}) {
  const t = useTranslations();
  const { daily } = state;
  const { target } = pack.meta;

  if (daily === null) {
    return (
      <span className={s.dayRow}>
        <span className={o.phrase} lang={target.code} dir={target.dir}>
          {pack.feedback.gameOver}
        </span>
      </span>
    );
  }

  // The streak with this bowl in it, whether or not it has been kept yet.
  const streak = bowlStreak(
    afterTodaysBowl(days, daily, state.difficulty),
    daily,
  );

  return (
    <span className={s.dayRow}>
      <span className={s.dayCount}>{t("letterSoup.day", { n: streak })}</span>
      <SoupShare state={state} pack={pack} day={daily} streak={streak} />
    </span>
  );
}

/**
 * A Letter soup run's game over (#1290): the shipped solo game over with
 * the bowls cleared, the day's row, LEFT IN THE POT and FOUND, and START to
 * play again.
 */
export function SoupGameOver({
  state,
  pack,
  days,
  onStart,
}: {
  state: SoupState;
  pack: LanguagePack;
  /** This browser's days for the pack, as last read. */
  days: SoupDays;
  onStart: () => void;
}) {
  const t = useTranslations();

  return (
    <GameOverPanel
      state={{ ...state, practice: false }}
      pack={pack}
      onStart={onStart}
      coach={null}
      missed={{
        itemIds: missedStudyIds(
          pack,
          leftInPot(state).map((m) => m.round.itemId),
        ),
        from: LETTER_SOUP_ID,
      }}
      result={
        <>
          {t("letterSoup.result", {
            score: padScore(state.score),
            bowls: state.bowl - 1,
          })}
          {state.newBest && <span className={o.newBest}>{t("newBest")}</span>}
        </>
      }
      detail={<DayRow state={state} pack={pack} days={days} />}
      review={<Review state={state} />}
    />
  );
}
