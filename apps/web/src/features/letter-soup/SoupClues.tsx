"use client";

import { LETTER_SOUP } from "@fluency-arcade/core/config/letterSoup";
import type { SoupState } from "@fluency-arcade/core/features/letter-soup/soupRun";
import type { Round } from "@fluency-arcade/core/game/types";
import { withoutClarifier } from "@fluency-arcade/core/lib/matching";
import { useTranslations } from "next-intl";

import { CrossIcon, TickIcon } from "../../components/icons/MarkIcons";
import { LangSpan } from "../../components/LangSpan";

import styles from "../duel/game.module.css";
import s from "./letterSoup.module.css";

/** A clue's word: open while it is still hidden, found (teal, ticked), or left at TIME UP (red, crossed). */
type ClueState = "open" | "found" | "left";

/**
 * One clue: the word's meaning, then the word's own line, which stays empty
 * until the word is found or TIME UP shows it (or from the start where the
 * difficulty's clue shows the word), so nothing moves when it fills.
 */
function Clue({
  round,
  status,
  shown,
}: {
  round: Round;
  status: ClueState;
  /** The difficulty's clue shows the word from the start. */
  shown: boolean;
}) {
  const t = useTranslations();
  const { reveal } = round;

  return (
    <li
      className={`${s.clue} ${status === "found" ? s.clueFound : status === "left" ? s.clueLeft : ""}`}
    >
      <LangSpan t={round.prompt} className={s.meaning} />
      <span className={s.wordLine}>
        {status === "found" && (
          <>
            <TickIcon className={s.mark} />
            <span className={styles.srOnly}>{t("letterSoup.clueFound")}</span>
          </>
        )}
        {status === "left" && (
          <>
            <CrossIcon className={s.mark} />
            <span className={styles.srOnly}>{t("letterSoup.clueLeft")}</span>
          </>
        )}
        {(shown || status !== "open") && (
          // The form as it is said, its clarifier left out: the meaning is beside it.
          <span className={s.word} lang={reveal.lang} dir={reveal.dir}>
            {withoutClarifier(reveal.text)}
          </span>
        )}
      </span>
    </li>
  );
}

/** The most clues that sit in two rows of two: a short phone then gives each the height of a full clue, where more get two lines each. */
const TWO_ROWS = 4;

/**
 * A bowl's clues, one per hidden word in the pot's order. Before a bowl is
 * dealt they are grey blocks, as many as the difficulty's bowl has words.
 */
export function SoupClues({
  state,
  words,
}: {
  state: Pick<SoupState, "dealt" | "found" | "band" | "difficulty">;
  /** The words of the difficulty's bowl: the clues to block out before one is dealt. */
  words: number;
}) {
  const t = useTranslations();
  const { dealt, found, band } = state;
  const list = `${s.clues} ${words <= TWO_ROWS ? s.cluesFew : ""}`;

  if (!dealt) {
    return (
      <ol className={list} aria-hidden="true">
        {Array.from({ length: words }, (_, i) => (
          <li key={i} className={`${s.clue} ${s.clueBlank}`} />
        ))}
      </ol>
    );
  }

  return (
    <ol className={list} aria-label={t("letterSoup.cluesLabel")}>
      {/* Index keys: a bowl's clues keep their order. */}
      {dealt.rounds.map((round, i) => (
        <Clue
          key={i}
          round={round}
          status={
            found.includes(i)
              ? "found"
              : band?.kind === "timeUp"
                ? "left"
                : "open"
          }
          shown={LETTER_SOUP.pots[state.difficulty].showsWord}
        />
      ))}
    </ol>
  );
}
