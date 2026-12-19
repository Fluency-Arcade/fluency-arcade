"use client";

import { DIFFICULTIES } from "@fluency-arcade/core/config/game";
import {
  difficultyForLevel,
  type LevelCheckState,
} from "@fluency-arcade/core/features/level-check/levelCheck";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { Button } from "../../components/ui/Button";
import { BandRows } from "./BandRows";

import l from "./level.module.css";

/**
 * The result (board Lv59BDesk, fourth screen): YOUR LEVEL, the difficulty it
 * sets on the EASY / NORMAL / HARD row, what it means, each band and the
 * quick check's score, then START PLAYING, which sets it.
 */
export function ResultStep({
  state,
  busy,
  onStart,
}: {
  state: Extract<LevelCheckState, { step: "result" }>;
  busy: boolean;
  onStart: (difficulty: Difficulty) => void;
}) {
  const t = useTranslations();

  const headingId = useId();
  const difficulty = difficultyForLevel(state.level);
  const name = t(`difficulty.names.${difficulty}`);

  return (
    <section
      className={`${l.panel} ${l.resultPanel}`}
      aria-labelledby={headingId}
    >
      <h2 id={headingId} className={l.heading}>
        {t("levelCheck.resultHeading")}
      </h2>
      <span className={l.level}>
        <span className={l.levelName}>{name}</span>
        <span
          className={l.seg}
          role="img"
          aria-label={t("levelCheck.resultSet", { difficulty: name })}
        >
          {DIFFICULTIES.map((d) => (
            <span key={d} className={d === difficulty ? l.segOn : undefined}>
              {t(`difficulty.names.${d}`)}
            </span>
          ))}
        </span>
      </span>
      <p className={l.resultLine}>{t(`levelCheck.resultLine.${difficulty}`)}</p>
      <BandRows
        checked={state.checked}
        level={state.level}
        quick={state.quick}
      />
      <span className={l.keepChecking}>{t("levelCheck.keepChecking")}</span>
      <Button
        variant="primary"
        className={l.go}
        aria-disabled={busy}
        // eslint-disable-next-line jsx-a11y/no-autofocus -- focus moves to the next action at the end, as at game over (docs/standards/ui-and-accessibility.md section 6).
        autoFocus
        onClick={() => onStart(difficulty)}
      >
        {t("levelCheck.start")}
      </Button>
    </section>
  );
}
