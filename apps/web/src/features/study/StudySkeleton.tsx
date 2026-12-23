"use client";

import { DIFFICULTIES, STUDY } from "@fluency-arcade/core/config/game";
import { boardSets } from "@fluency-arcade/core/features/study/studyBoard";
import { STUDY_EXERCISES } from "@fluency-arcade/core/features/study/studyExercises";
import { STUDY_DIRECTIONS } from "@fluency-arcade/core/features/study/studyOptions";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { Select } from "../../components/ui/Select";
import { CycleRow, Row } from "./BoardRows";
import { AnkiDeckIcon } from "./DeckIcons";
import { SizeRow } from "./SizeRow";
import { WordbookLink } from "./StudyBarLinks";

import u from "../../components/ui/ui.module.css";
import g from "../duel/game.module.css";
import b from "./board.module.css";
import s from "./study.module.css";

/** A value not known yet: a flat block the size of `text`, which it hides. */
function Block({ text }: { text: string }) {
  return <span className={b.block}>{text}</span>;
}

const still = () => undefined;

/**
 * The study screen while the pack and the account are read: the options
 * board's rows, built from the same row parts with their labels in place
 * and their values flat blocks, and YOUR SESSION's frame, so nothing moves
 * when the screen arrives. Inert, and screen readers hear only LOADING.
 */
export function StudySkeleton() {
  const t = useTranslations();
  const row = { current: false, off: false, onCursor: still };
  const cycle = { ...row, onStep: still, at: -1 };

  return (
    <main className={s.body} aria-busy="true">
      <p className={g.srOnly} role="status">
        {t("nav.loading")}
      </p>
      <div className={b.layout} inert>
        <section className={b.board}>
          <CycleRow
            {...cycle}
            row="deck"
            label={t("study.board.deck")}
            value={<Block text={t("study.sets.due")} />}
            line={<Block text={t("study.board.lines.due")} />}
            of={boardSets(null).length}
          />
          <TopicSkeleton />
          <CycleRow
            {...cycle}
            row="level"
            label={t("study.board.level")}
            value={<Block text={t("difficulty.names.normal")} />}
            of={DIFFICULTIES.length}
          />
          <CycleRow
            {...cycle}
            row="direction"
            label={t("study.board.direction")}
            value={<Block text={t("study.board.both")} />}
            of={STUDY_DIRECTIONS.length}
          />
          <SizeRow
            {...row}
            row="size"
            label={t("study.board.size")}
            size={STUDY.size}
            min={1}
            count={null}
            onSize={still}
            onRowKey={still}
            onStart={still}
          />
          <CycleRow
            {...cycle}
            row="type"
            label={t("study.board.type")}
            value={<Block text={t("study.flashcards").toUpperCase()} />}
            of={STUDY_EXERCISES.length}
          />
        </section>
        <section className={b.session}>
          <span className={b.sessionLabel}>{t("study.board.session")}</span>
          <span className={b.big}>
            <Block text={String(STUDY.size)} />
          </span>
          <span className={b.meta}>
            <Block text={t("study.sets.due")} />
          </span>
          <span className={b.preview} />
          <span className={b.meta}>
            <Block text={t("study.board.minutes", { min: 2 })} />
          </span>
          <span className={b.metaPhone}>
            <Block text={t("study.sets.due")} />
          </span>
          <span className={`${u.button} ${b.start} ${b.startOff}`}>
            {t("study.study")}
          </span>
        </section>
      </div>
    </main>
  );
}

/** TOPIC's row (#1245) with its menu on ALL, disabled: every pack offers topics today. */
function TopicSkeleton() {
  const t = useTranslations();
  const labelId = useId();

  return (
    <Row
      row="topic"
      current={false}
      off={false}
      onCursor={still}
      labelId={labelId}
      label={
        <span id={labelId} className={b.label}>
          {t("study.board.topic")}
        </span>
      }
    >
      <span className={b.menu}>
        <Select aria-labelledby={labelId} disabled>
          <option>{t("topics.all")}</option>
        </Select>
      </span>
    </Row>
  );
}

/** WORDBOOK and the Anki export's dim frame while the account is read, so the bar doesn't move when they arrive. */
export function StudyBarSkeleton() {
  return (
    <span className={s.barLinks}>
      <WordbookLink />
      <span className={s.ankiExport} aria-disabled="true">
        <AnkiDeckIcon />
      </span>
    </span>
  );
}
