"use client";

import type { StudyChoice } from "@fluency-arcade/core/features/study/studyBoard";
import {
  exerciseFirst,
  type StudyDeck,
} from "@fluency-arcade/core/features/study/studyExercises";
import { practiceMinutes } from "@fluency-arcade/core/features/wordbook/dueToday";
import { modeName } from "@fluency-arcade/core/game/modeName";
import { findItem, loadPack } from "@fluency-arcade/core/packs/index";
import { useTranslations } from "next-intl";
import { use, useId } from "react";

import { WordWithReading } from "../../components/LangSpan";
import { useMenuScreen } from "../../components/MenuScreen";
import { Button } from "../../components/ui/Button";
import { GuestAsk } from "./GuestAsk";

import b from "./board.module.css";

/**
 * YOUR SESSION (board round 72, option A): the size in big numbers, DECK ·
 * TYPE · DIRECTION, the first card's front, about how many minutes at the
 * account's average answer time (`answerMs`; null when unknown), and START
 * as STUDY N. On a phone it is one line over START, pinned to the bottom.
 * A guest's START is SIGN IN, which opens sign-in (#1255); with no deck
 * known (from the hub) the sign-in ask stands where the size and card
 * would be.
 */
export function SessionPanel({
  choice,
  deck,
  direction,
  answerMs,
  dealing,
  onStart,
}: {
  choice: StudyChoice;
  /** Null while unknown (the shelf didn't load): START still deals. */
  deck: StudyDeck | null;
  /** DIRECTION as the board shows it. */
  direction: string;
  answerMs: number | null;
  dealing: boolean;
  onStart: () => void;
}) {
  const t = useTranslations();
  const { account } = useMenuScreen();
  const labelId = useId();
  const locked = account.user == null;
  const asking = locked && deck === null;
  const empty = deck?.words === 0;
  const summary = t("study.board.summary", {
    deck: t(`study.sets.${choice.set}`),
    type: modeName(t, choice.type).toUpperCase(),
    direction,
  });
  const min =
    answerMs === null || empty ? null : practiceMinutes(choice.size, answerMs);

  return (
    <section className={b.session} aria-labelledby={labelId}>
      <h2 id={labelId} className={b.sessionLabel}>
        {t("study.board.session")}
      </h2>
      {asking ? (
        <>
          <span className={b.meta}>{summary}</span>
          <GuestAsk at="session" />
        </>
      ) : (
        <>
          <span className={b.big}>{empty ? "–" : choice.size}</span>
          <span className={b.meta}>{summary}</span>
          <span className={b.preview}>
            {deck && <Preview deck={deck} choice={choice} />}
          </span>
        </>
      )}
      <span className={b.meta}>
        {min !== null && t("study.board.minutes", { min })}
      </span>
      <span className={b.metaPhone}>
        {min === null
          ? summary
          : t("study.board.summaryMinutes", { summary, min })}
      </span>
      <SessionStart
        locked={locked}
        empty={empty}
        dealing={dealing}
        size={choice.size}
        onStart={onStart}
      />
    </section>
  );
}

/** START as STUDY N, greyed with nothing to deal, and a guest's SIGN IN, which opens sign-in. */
function SessionStart({
  locked,
  empty,
  dealing,
  size,
  onStart,
}: {
  locked: boolean;
  empty: boolean;
  dealing: boolean;
  size: number;
  onStart: () => void;
}) {
  const t = useTranslations();
  const { openSignIn } = useMenuScreen();

  if (locked) {
    return (
      <Button variant="primary" className={b.start} onClick={openSignIn}>
        {t("account.signIn")}
      </Button>
    );
  }

  return (
    <Button
      variant="primary"
      className={`${b.start} ${empty ? b.startOff : ""}`}
      aria-disabled={empty || dealing}
      onClick={() => {
        if (!empty && !dealing) {
          onStart();
        }
      }}
    >
      {empty ? (
        t("study.board.nothing")
      ) : (
        <>
          <span className={b.play} aria-hidden="true" />
          {t("study.studyCount", { n: size })}
        </>
      )}
    </Button>
  );
}

/**
 * The first card's front, in its direction: the target word under target
 * → base, its meaning under base → target. Under BOTH the first card's way
 * is only dealt at START, so it shows both sides, the word over its
 * meaning. Waits for the pack's words, inside the screen's one Suspense.
 */
function Preview({ deck, choice }: { deck: StudyDeck; choice: StudyChoice }) {
  const { pack } = useMenuScreen();
  const full = use(loadPack(pack.meta.id));
  const id = exerciseFirst(choice.type, deck);
  const item = id === undefined ? undefined : findItem(full, id);

  if (!item || (item.kind !== "word" && item.kind !== "phrase")) {
    return null;
  }

  const { target, base } = full.meta;
  const word = (
    <span lang={target.code} dir={target.dir}>
      <WordWithReading
        text={item.target}
        reading={item.kind === "word" ? item.reading : undefined}
      />
    </span>
  );
  const meaning = (
    <span lang={base.code} dir={base.dir}>
      {item.base[0]}
    </span>
  );

  switch (choice.direction) {
    case "toTarget":
      return meaning;
    case "toBase":
      return word;
    case "both":
      return (
        <span className={b.previewBoth}>
          {word}
          <span className={b.previewMeaning}>{meaning}</span>
        </span>
      );
  }
}
