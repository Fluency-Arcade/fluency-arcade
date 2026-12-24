import {
  letterCount,
  maskedAnswer,
} from "@fluency-arcade/core/features/wordbies/wordbiesHints";
import type { WordbiesMode } from "@fluency-arcade/core/features/wordbies/wordbiesMode";
import { wordStrikeRules } from "@fluency-arcade/core/game/minigames/word-strike/wordStrikeRounds";
import type { Direction } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { HowToStep } from "@/components/HowToParts";
import { LangSpan } from "@/components/LangSpan";

import tm from "@/components/title.module.css";

import w from "./wordbies.module.css";

/** The last step's tag halfway through filling in: half the answer's letters, rounded down. */
const halfShown = (answer: string) =>
  maskedAnswer(answer, Math.floor(letterCount(answer) / 2));

/**
 * Wordbies' HOW TO PLAY steps, drawn with the run's own parts and the pack's
 * first word, as a run deals it (Word Strike's round, in the chosen
 * direction): a Wordbie walking in with its tag, the answer typed, and, on
 * NORMAL, the tag filling in a letter at a time (EASY's picks and HARD's
 * tags never do, #977, #1252).
 */
export function WordbiesSteps({
  pack,
  direction,
  mode,
}: {
  pack: LanguagePack;
  direction: Direction;
  mode: WordbiesMode;
}) {
  const t = useTranslations();

  const { prompt, reveal } = wordStrikeRules.sampleRound(pack, {
    direction,
    difficulty: "normal",
  });

  return (
    <>
      <HowToStep
        n={1}
        text={t("wordbies.howTo.steps.0")}
        visual={
          <span className={w.step} aria-hidden="true">
            <LangSpan t={prompt} className={w.tag} />
            <span className={w.wordbie} />
          </span>
        }
      />
      <HowToStep
        n={2}
        text={t("wordbies.howTo.steps.1")}
        visual={
          <>
            <span className={tm.stepInput} lang={reveal.lang} dir={reveal.dir}>
              {reveal.text}
            </span>
            <span className={tm.stepKey}>{t("enterKey")}</span>
          </>
        }
      />
      {mode.letters && (
        <HowToStep
          n={3}
          text={t("wordbies.howTo.steps.2")}
          visual={
            <span className={w.step} aria-hidden="true">
              <span className={w.tag}>
                <LangSpan t={prompt} />
                <span lang={reveal.lang} dir={reveal.dir} className={w.hint}>
                  {halfShown(reveal.text)}
                </span>
              </span>
            </span>
          }
        />
      )}
    </>
  );
}
