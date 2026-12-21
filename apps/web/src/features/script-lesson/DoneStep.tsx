"use client";

import type { AskedScript } from "@fluency-arcade/core/features/level-check/levelCheck";
import type {
  LanguageInfo,
  ScriptLetter,
} from "@fluency-arcade/core/packs/types";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import { Button, buttonClass } from "../../components/ui/Button";
import { ChartStrip } from "./ChartStrip";
import { useFocusIfLost } from "./useFocusIfLost";

import l from "../level-check/level.module.css";
import s from "./script.module.css";

const DONE = { step: "done" } as const;

/**
 * HANGUL DONE: the whole chart in teal and its letter count (CHINESE DONE:
 * every character learnt, and the tones before them, #1045), then AGAIN (the
 * first step) or PLAY (leaves as BACK does).
 */
export function DoneStep({
  script,
  letters,
  tones,
  language,
  leave,
  onAgain,
}: {
  script: AskedScript;
  letters: readonly ScriptLetter[];
  tones: number;
  language: LanguageInfo;
  leave: "/" | "/arcade";
  onAgain: () => void;
}) {
  const t = useTranslations();

  const play = useRef<HTMLAnchorElement>(null);

  useFocusIfLost(play);

  return (
    <>
      <section className={`${s.panel} ${s.donePanel}`}>
        <h2 className={s.doneHeading}>{t(`script.${script}.done`)}</h2>
        <ChartStrip letters={letters} state={DONE} language={language} full />
        <span className={s.count}>
          {t(`script.${script}.count`, { n: letters.length, tones })}
        </span>
      </section>
      <div className={s.foot}>
        <Button variant="outlined" className={l.skip} onClick={onAgain}>
          {t("script.again")}
        </Button>
        <Link
          ref={play}
          href={leave}
          className={buttonClass(`${l.go} ${s.link}`, "primary")}
        >
          {t("script.play")}
        </Link>
      </div>
    </>
  );
}
