import {
  chartMark,
  type ScriptLessonState,
} from "@fluency-arcade/core/features/script/scriptLesson";
import type {
  LanguageInfo,
  ScriptLetter,
} from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import s from "./script.module.css";

const MARK_CLASS = { done: s.cellDone, now: s.cellNow, later: "" } as const;

/**
 * The whole chart over the lesson (option D): finished groups' letters in
 * teal, this group's lit with a gold edge, later ones faint. `full` is the
 * end's bigger chart, every letter teal.
 */
export function ChartStrip({
  letters,
  state,
  language,
  full = false,
}: {
  letters: readonly ScriptLetter[];
  state: ScriptLessonState;
  language: LanguageInfo;
  full?: boolean;
}) {
  const t = useTranslations();

  const done = letters.filter((l) => chartMark(state, l.group) === "done");

  return (
    <ol
      className={full ? s.chart : s.strip}
      lang={language.code}
      dir={language.dir}
      aria-label={t("script.chart", {
        done: done.length,
        total: letters.length,
      })}
    >
      {letters.map((l) => (
        <li
          key={l.letter}
          className={`${s.cell} ${MARK_CLASS[chartMark(state, l.group)]}`}
        >
          {l.letter}
        </li>
      ))}
    </ol>
  );
}
