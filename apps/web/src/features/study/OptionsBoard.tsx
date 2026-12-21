"use client";

import { DIFFICULTIES } from "@fluency-arcade/core/config/game";
import { deckLine } from "@fluency-arcade/core/features/study/deckLine";
import type { BoardRow } from "@fluency-arcade/core/features/study/studyBoard";
import { STUDY_EXERCISES } from "@fluency-arcade/core/features/study/studyExercises";
import {
  sizeMin,
  STUDY_DIRECTIONS,
} from "@fluency-arcade/core/features/study/studyOptions";
import { modeName } from "@fluency-arcade/core/game/modeName";
import { useTranslations } from "next-intl";
import type { RefObject } from "react";

import { useMenuScreen } from "../../components/MenuScreen";
import { Button } from "../../components/ui/Button";
import { CycleRow } from "./BoardRows";
import { SizeRow } from "./SizeRow";
import type { LinkedSet } from "./studyDealing";
import type { useStudyBoard } from "./useStudyBoard";

import b from "./board.module.css";

type Board = ReturnType<typeof useStudyBoard>;

/** What every row takes from the board: its row, the cursor, whether it is locked, and its ◂ ▸. */
type RowParts = {
  row: BoardRow;
  current: boolean;
  off: boolean;
  onCursor: () => void;
  onStep: (d: 1 | -1) => void;
};

/**
 * The options board (board round 72, option A): DECK, LEVEL, DIRECTION,
 * SIZE and TYPE, one row each, the ▶ cursor on the current one. A guest
 * sees every row locked and the sign-in ask under them, where it moves no
 * row from where the skeleton, which can't know the account, draws it.
 */
export function OptionsBoard({
  board,
  boardRef,
  linked,
  played,
  direction,
  failed,
  onStart,
}: {
  board: Board;
  boardRef: RefObject<HTMLElement | null>;
  linked: LinkedSet | null;
  /** Whether the account has played a game, so LAST GAME has one (false too when the shelf didn't load). */
  played: boolean;
  /** DIRECTION's value as shown: KO → EN, or BOTH. */
  direction: string;
  /** The last deal didn't load (offline, signed out elsewhere). */
  failed: boolean;
  onStart: () => void;
}) {
  const t = useTranslations();
  const { account } = useMenuScreen();
  const { choice, open, difficulty, count } = board;
  const locked = account.user == null;
  const row = (r: BoardRow): RowParts => ({
    row: r,
    current: !locked && board.row === r,
    off: locked,
    onCursor: () => board.setRow(r),
    onStep: (d) => board.step(r, d),
  });

  return (
    <section
      ref={boardRef}
      className={b.board}
      aria-label={t("study.board.title")}
    >
      {failed && <LoadFailed />}
      <DeckRow
        board={board}
        row={row("deck")}
        linked={linked}
        played={played}
      />
      <CycleRow
        {...row("level")}
        label={t("study.board.level")}
        off={locked || !open.row("level")}
        value={t(`difficulty.names.${difficulty}`)}
        at={DIFFICULTIES.indexOf(difficulty)}
        of={DIFFICULTIES.length}
      />
      <CycleRow
        {...row("direction")}
        label={t("study.board.direction")}
        value={direction}
        at={STUDY_DIRECTIONS.indexOf(choice.direction)}
        of={STUDY_DIRECTIONS.length}
        skipped={(i) => !open.direction(STUDY_DIRECTIONS[i])}
      />
      <SizeRow
        {...row("size")}
        label={t("study.board.size")}
        size={choice.size}
        min={sizeMin(choice.type, count ?? 0)}
        count={count}
        onSize={board.setSize}
        onRowKey={board.moveRow}
        onStart={onStart}
      />
      <CycleRow
        {...row("type")}
        label={t("study.board.type")}
        value={modeName(t, choice.type).toUpperCase()}
        at={STUDY_EXERCISES.indexOf(choice.type)}
        of={STUDY_EXERCISES.length}
        skipped={(i) => !open.type(STUDY_EXERCISES[i])}
      />
      {locked && <GuestAsk />}
    </section>
  );
}

/** DECK: the deck's name and count, LAST GAME's in the rival's colour, and its short line. */
function DeckRow({
  board,
  row,
  linked,
  played,
}: {
  board: Board;
  row: RowParts;
  linked: LinkedSet | null;
  played: boolean;
}) {
  const t = useTranslations();
  const { set } = board.choice;

  return (
    <CycleRow
      {...row}
      label={t("study.board.deck")}
      value={
        <>
          {t(`study.sets.${set}`)}
          {!row.off && board.count !== null && (
            <span className={b.count}>{board.count}</span>
          )}
        </>
      }
      line={row.off ? "" : deckLine(t, set, board.deck, linked, played)}
      missed={set === "missed"}
      at={board.sets.indexOf(set)}
      of={board.sets.length}
      skipped={(i) => !board.open.deck(board.sets[i])}
    />
  );
}

/** The last deal didn't load: the line over the rows. */
function LoadFailed() {
  const t = useTranslations();

  return (
    <p className={b.failed} role="alert">
      {t("study.loadFailed")}
    </p>
  );
}

/** A guest's sign-in ask, under the locked rows. */
function GuestAsk() {
  const t = useTranslations();
  const { openSignIn } = useMenuScreen();

  return (
    <div className={b.guest}>
      <span className={b.guestText}>
        <h2 className={b.guestTitle}>{t("study.guestTitle")}</h2>
        <span className={b.guestBody}>{t("study.guestBody")}</span>
      </span>
      <Button variant="primary" className={b.guestSignIn} onClick={openSignIn}>
        {t("account.signIn")}
      </Button>
    </div>
  );
}
