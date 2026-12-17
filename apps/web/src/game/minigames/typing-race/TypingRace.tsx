import { HAS_CONTENT } from "@fluency-arcade/core/game/minigames/shared/content";
import { wordPiece } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import { askableWords } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { HowToStep } from "@/components/HowToParts";

import type { ScreenMinigame, ShowcaseProps } from "../../types";
import { RaceClock } from "./RaceHud";
import { RaceScreen } from "./RaceScreen";

import tm from "@/components/title.module.css";

import r from "./race.module.css";

/** The time survived on HOW TO PLAY's clock: a run well past its first minute. */
const STEP_SECONDS = 85;

/** The pack's first words, the third of them being typed. */
const sampleWords = (pack: LanguagePack) =>
  askableWords(pack)
    .slice(0, 6)
    .map((w) => wordPiece(w).words.join(" "));

/** A word half typed: its first letter in ink, the caret, the rest still to type. */
function HalfTyped({ word }: { word: string }) {
  const [first = "", ...rest] = Array.from(word);

  return (
    <>
      {first}
      <span className={r.pvCaret} />
      <span className={r.todo}>{rest.join("")}</span>
    </>
  );
}

function TypingRaceHowTo({ pack }: ShowcaseProps) {
  const t = useTranslations();

  const { target } = pack.meta;
  const word = sampleWords(pack).at(0) ?? "";

  return (
    <>
      <HowToStep
        n={1}
        text={t("minigameInfo.typing-race.steps.0")}
        visual={
          <span className={tm.stepPrompt} lang={target.code} dir={target.dir}>
            <HalfTyped word={word} />
          </span>
        }
      />
      <HowToStep
        n={2}
        text={t("minigameInfo.typing-race.steps.1")}
        visual={<span className={tm.stepKey}>{t("race.spaceKey")}</span>}
      />
      <HowToStep
        n={3}
        text={t("minigameInfo.typing-race.steps.2")}
        visual={
          <span className={`${r.stat} ${r.stepClock}`} aria-hidden="true">
            <RaceClock seconds={STEP_SECONDS} />
          </span>
        }
      />
    </>
  );
}

export const typingRace: ScreenMinigame = {
  id: "typing-race",
  usesDirection: false,
  usesDifficulty: true,
  typesAnswers: true,
  hasContent: HAS_CONTENT["typing-race"],
  Screen: RaceScreen,
  HowTo: TypingRaceHowTo,
};
