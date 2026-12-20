"use client";

import {
  type AskedScript,
  SCRIPT_ANSWERS,
  type ScriptAnswer,
} from "@fluency-arcade/core/features/level-check/levelCheck";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import l from "./level.module.css";

const ANSWERS = Object.keys(SCRIPT_ANSWERS) as ScriptAnswer[];

/**
 * A CAN YOU READ …? tile's contents (#790), shared by the step and `/level`'s
 * skeleton: its signal bars (both lit on YES, one on NOT YET, as WHERE ARE
 * YOU?'s light more the further along), its name and its line, the script's
 * sample tagged with the pack's language.
 */
export function ScriptTileContent({
  answer,
  script,
  pack,
}: {
  answer: ScriptAnswer;
  script: AskedScript;
  pack: PackShell;
}) {
  const t = useTranslations();

  const lit = ANSWERS.length - ANSWERS.indexOf(answer);
  const { target } = pack.meta;

  return (
    <>
      <span className={l.bars} aria-hidden="true">
        {ANSWERS.map((b, n) => (
          <span key={b} className={`${l.bar} ${n < lit ? l.barOn : ""}`} />
        ))}
      </span>
      <span className={l.whereName}>
        {t(`levelCheck.scriptAnswers.${answer}.name`)}
      </span>
      <span className={l.whereLine}>
        {t.rich(`levelCheck.scriptAnswers.${answer}.line`, {
          sample: t(`levelCheck.script.${script}.sample`),
          lang: (chunks) => (
            <span lang={target.code} dir={target.dir}>
              {chunks}
            </span>
          ),
        })}
      </span>
    </>
  );
}
