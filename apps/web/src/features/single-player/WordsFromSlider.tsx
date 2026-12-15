"use client";

import { WORDS_FROM } from "@fluency-arcade/core/config/game";
import type { WordsFrom } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";
import { use, useId } from "react";

import { SoloMenuContext } from "./soloMenu";
import { usesWordMix } from "./wordsFrom";

import tm from "../../components/title.module.css";

/** Each step's name, NEW to WORDBOOK. */
const STEP_NAMES = {
  0: "allNew",
  25: "quarter",
  50: "half",
  75: "threeQuarters",
  100: "allWordbook",
} as const satisfies Record<WordsFrom, string>;

/**
 * WORDS FROM (#771): a native range of five steps, NEW to WORDBOOK, with the
 * step's name beside its label, and a line saying Wordbies follows it too
 * (#785). Only for a signed-in player, under DIFFICULTY for the games that
 * draw a word mix; nothing otherwise.
 */
export function WordsFromSlider({ minigameId }: { minigameId: string }) {
  const t = useTranslations();

  const id = useId();
  const wordsFrom = use(SoloMenuContext)?.wordsFrom;

  if (!wordsFrom || !usesWordMix(minigameId)) {
    return null;
  }

  const { value, set } = wordsFrom;
  const name = t(`wordsFrom.steps.${STEP_NAMES[value]}`);

  return (
    <div className={tm.wordsFrom}>
      <span className={tm.wordsFromHead}>
        <label htmlFor={id} className={tm.wordsFromLabel}>
          {t("wordsFrom.label")}
        </label>
        {/* Read out as the range's value (aria-valuetext), not again here. */}
        <span className={tm.wordsFromValue} aria-hidden="true">
          {name}
        </span>
      </span>
      <span data-focus-field className={tm.wordsFromField}>
        <input
          id={id}
          type="range"
          className={tm.wordsFromRange}
          min={0}
          max={WORDS_FROM.length - 1}
          step={1}
          value={WORDS_FROM.indexOf(value)}
          aria-valuetext={name}
          onChange={(e) => {
            const step = WORDS_FROM.at(e.currentTarget.valueAsNumber);

            if (step !== undefined) {
              set(step);
            }
          }}
        />
      </span>
      <span className={tm.wordsFromEnds} aria-hidden="true">
        <span>{t("wordsFrom.new")}</span>
        <span>{t("wordsFrom.wordbook")}</span>
      </span>
      <p className={tm.wordsFromNote}>{t("wordsFrom.alsoWordbies")}</p>
    </div>
  );
}
