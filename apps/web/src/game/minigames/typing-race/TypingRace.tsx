import { HAS_CONTENT } from "@fluency-arcade/core/game/minigames/shared/content";
import { racePool } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { HowToStep } from "@/components/HowToParts";

import type { ScreenMinigame, ShowcaseProps } from "../../types";
import { LeadMeter } from "./LeadMeter";
import { RaceScreen } from "./RaceScreen";

import tm from "@/components/title.module.css";

import r from "./race.module.css";

/** The lead meter on HOW TO PLAY: Stik a few words ahead of the snow. */
const STEP_PIPS = 4;

/** The pack's shortest Easy sentence, as a run deals it (#1218), so it fits the step. */
const sampleSentence = (pack: LanguagePack): string =>
  racePool(pack, { difficulty: "easy" })
    .map((piece) => piece.words.join(" "))
    .reduce<string | undefined>(
      (shortest, text) =>
        shortest === undefined || text.length < shortest.length
          ? text
          : shortest,
      undefined,
    ) ?? "";

/** A sentence half typed: its first letter in ink, the caret, the rest still to type. */
function HalfTyped({ text }: { text: string }) {
  const [first = "", ...rest] = Array.from(text);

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
  const sentence = sampleSentence(pack);

  return (
    <>
      <HowToStep
        n={1}
        text={t("minigameInfo.typing-race.steps.0")}
        visual={
          <span
            className={`${tm.stepPrompt} ${tm.stepSentence}`}
            lang={target.code}
            dir={target.dir}
          >
            <HalfTyped text={sentence} />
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
          <span aria-hidden="true">
            <LeadMeter pips={STEP_PIPS} danger={false} slipped={false} />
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
