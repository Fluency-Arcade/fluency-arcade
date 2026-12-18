import { ticketOfficeSounds } from "@fluency-arcade/core/features/sound/arcadeDuelSounds";
import {
  sampleNumberRound,
  startNumberDraw,
} from "@fluency-arcade/core/game/minigames/numbers/numberPrompts";
import { HAS_CONTENT } from "@fluency-arcade/core/game/minigames/shared/content";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { HowToStep } from "@/components/HowToParts";
import { LangSpan, wordBreakStyle } from "@/components/LangSpan";

import { ListenIcon } from "../../../components/icons/ListenIcon";
import type { Minigame, ShowcaseProps } from "../../types";
import { Cells } from "./AnswerBoxes";
import { numberSayer } from "./sayNumber";
import { TicketResult, ticketReview } from "./TicketGameOver";
import { TicketOffice } from "./TicketOffice";

import styles from "./numbers.module.css";

/** HOW TO PLAY's ticket answer: 03:45, in the ticket's own boxes. */
const STEP_TIME = "0345";

/** Says the pack's number prompts, dates in the current year and prices in its currency. */
const sayerFor = (pack: LanguagePack) =>
  numberSayer(
    pack.meta.target.code,
    new Date().getFullYear(),
    pack.meta.currency,
  );

/** HOW TO PLAY: the traveller's words written out for a pack with number spelling (#878), else the voice. */
function NumbersHowTo({ pack }: ShowcaseProps) {
  const t = useTranslations();
  const { prompt, written } = sampleNumberRound(pack, sayerFor(pack));

  return (
    <>
      <HowToStep
        n={1}
        text={t("minigameInfo.numbers.steps.0")}
        visual={
          written ? (
            <LangSpan
              t={prompt}
              className={styles.stepWords}
              style={wordBreakStyle(prompt)}
            />
          ) : (
            <ListenIcon saying className={styles.stepSpeaker} />
          )
        }
      />
      <HowToStep
        n={2}
        text={t("minigameInfo.numbers.steps.1")}
        visual={
          <span className={styles.stepCells}>
            <Cells kind="time" shown={STEP_TIME} next={null} />
          </span>
        }
      />
      <HowToStep
        n={3}
        text={t("minigameInfo.numbers.steps.2")}
        visual={
          <span className={styles.stepPaid} aria-hidden="true">
            {t("numbers.paid")}
          </span>
        }
      />
    </>
  );
}

export const numbers: Minigame = {
  id: "numbers",
  // Ticket office: a time, a date, a sum, a price or a count heard in the target language, typed in digits or picked from four (#839).
  usesDirection: false,
  usesDifficulty: true,
  hasContent: HAS_CONTENT.numbers,
  sampleRound: (pack, opts) =>
    sampleNumberRound(pack, sayerFor(pack), {
      difficulty: opts.difficulty,
      pick: opts.answerBy === "pick",
    }),
  startDraw: (pack, opts) =>
    startNumberDraw(pack, sayerFor(pack), {
      year: new Date().getFullYear(),
      difficulty: opts.difficulty,
      pick: opts.answerBy === "pick",
    }),
  PlayArea: TicketOffice,
  arcade: {
    Result: TicketResult,
    review: ticketReview,
    hudCombo: true,
    sounds: ticketOfficeSounds,
  },
  HowTo: NumbersHowTo,
};
