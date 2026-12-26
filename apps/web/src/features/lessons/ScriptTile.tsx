import { SCRIPT_LESSON } from "@fluency-arcade/core/config/game";
import type { AskedScript } from "@fluency-arcade/core/features/level-check/levelCheck";
import { FROM_LESSONS } from "@fluency-arcade/core/features/script/scriptLesson";
import type {
  LanguageInfo,
  ScriptLetter,
} from "@fluency-arcade/core/packs/types";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import c from "./lessons.module.css";

/** A course's script lesson, as the topics screen's first tile shows it. */
export type TileScript = {
  script: AskedScript;
  letters: readonly ScriptLetter[];
  language: LanguageInfo;
};

/**
 * The script lesson's tile on the topics screen (#1343), first and across
 * the whole row, so the topics keep their places: the lesson's own name and,
 * where a topic has its squares, its first letters. No count: nothing is
 * kept of the script lesson. It opens `/read`, which then leaves back here.
 */
export async function ScriptTile({ script, letters, language }: TileScript) {
  const t = await getTranslations();

  return (
    <Link
      href={`/read?from=${FROM_LESSONS}`}
      className={`${c.tile} ${c.scriptTile}`}
    >
      <span className={c.tileName}>{t(`script.${script}.title`)}</span>
      <span
        className={c.scriptLetters}
        lang={language.code}
        dir={language.dir}
        aria-hidden="true"
      >
        {letters.slice(0, SCRIPT_LESSON.tileSample).map((l) => (
          <span key={l.letter}>{l.letter}</span>
        ))}
      </span>
    </Link>
  );
}
