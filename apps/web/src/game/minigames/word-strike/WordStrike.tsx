import { HAS_CONTENT } from "@fluency-arcade/core/game/minigames/shared/content";
import {
  practiceWords,
  wordStrikeRules,
} from "@fluency-arcade/core/game/minigames/word-strike/wordStrikeRounds";
import {
  type LangText,
  langText,
  type MinigameOptions,
} from "@fluency-arcade/core/game/types";
import { withoutClarifier } from "@fluency-arcade/core/lib/matching";
import { askableWords } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { HowToStep, StageProgressVisual } from "@/components/HowToParts";

import { type ShowcaseProps, type StripMinigame } from "../../types";
import { WordStrikeControls } from "./WordStrikeControls";

import tm from "@/components/title.module.css";

/** The pack's first word as prompt and typed answer, in the chosen direction. */
function sample(
  pack: LanguagePack,
  opts: MinigameOptions,
): { prompt: LangText; answer: LangText; answerName: string } {
  const word = askableWords(pack)[0];
  const { target, base } = pack.meta;

  return opts.direction === "toTarget"
    ? {
        prompt: langText(base, word.base[0]),
        answer: langText(target, word.target),
        answerName: target.name,
      }
    : {
        prompt: langText(target, word.target),
        answer: langText(base, word.base[0]),
        answerName: base.name,
      };
}

function WordStrikeHowTo({ pack, opts }: ShowcaseProps) {
  const t = useTranslations();

  const { prompt, answer, answerName } = sample(pack, opts);

  return (
    <>
      <HowToStep
        n={1}
        text={t("minigameInfo.word-strike.steps.0")}
        visual={
          <span className={tm.stepPrompt} lang={prompt.lang} dir={prompt.dir}>
            {prompt.text}
          </span>
        }
      />
      <HowToStep
        n={2}
        text={t("minigameInfo.word-strike.steps.1", { language: answerName })}
        visual={
          <>
            <span className={tm.stepInput} lang={answer.lang} dir={answer.dir}>
              {withoutClarifier(answer.text)}
            </span>
            <span className={tm.stepKey}>{t("enterKey")}</span>
          </>
        }
      />
      <HowToStep
        n={3}
        text={t("minigameInfo.word-strike.steps.2")}
        visual={<StageProgressVisual />}
      />
    </>
  );
}

export const wordStrike: StripMinigame = {
  ...wordStrikeRules,
  usesDirection: true,
  usesDifficulty: true,
  typesAnswers: true,
  hasContent: HAS_CONTENT["word-strike"],
  practiceItems: (pack, missedItemIds) =>
    practiceWords(pack, missedItemIds).map((w) => w.id),
  Controls: WordStrikeControls,
  HowTo: WordStrikeHowTo,
};
