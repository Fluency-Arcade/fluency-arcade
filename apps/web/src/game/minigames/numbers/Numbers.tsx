import {
  sampleNumberRound,
  startNumberDraw,
} from "@fluency-arcade/core/game/minigames/numbers/numberPrompts";
import { HAS_CONTENT } from "@fluency-arcade/core/game/minigames/shared/content";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { HowToStep } from "@/components/HowToParts";

import { ListenIcon } from "../../../components/icons/ListenIcon";
import type { Minigame } from "../../types";
import { numberSayer } from "./sayNumber";
import { TicketResult, ticketReview } from "./TicketGameOver";
import { TicketOffice } from "./TicketOffice";

import tm from "@/components/title.module.css";

import styles from "./numbers.module.css";

/** Says the pack's number prompts, dates in the current year and prices in its currency. */
const sayerFor = (pack: LanguagePack) =>
  numberSayer(
    pack.meta.target.code,
    new Date().getFullYear(),
    pack.meta.currency,
  );

/** The sample answer on the card and in the how-to: 03:45, drawn in boxes. */
function SampleBoxes({ className }: { className: string }) {
  return (
    <span className={className} aria-hidden="true">
      <span>0</span>
      <span>3</span>
      <b>:</b>
      <span>4</span>
      <span>5</span>
    </span>
  );
}

function NumbersPreview() {
  const t = useTranslations();

  return (
    <span
      className={tm.preview}
      role="img"
      aria-label={t("numbers.previewAria")}
    >
      <span className={styles.pvSpeaker}>
        <ListenIcon saying className={styles.pvSpeakerIcon} />
      </span>
      <SampleBoxes className={styles.pvBoxes} />
    </span>
  );
}

function NumbersHowTo() {
  const t = useTranslations();

  return (
    <>
      <HowToStep
        n={1}
        text={t("minigameInfo.numbers.steps.0")}
        visual={<ListenIcon saying className={styles.stepSpeaker} />}
      />
      <HowToStep
        n={2}
        text={t("minigameInfo.numbers.steps.1")}
        visual={<SampleBoxes className={styles.stepBoxes} />}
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
  // Ticket office: a time, a date, a sum, a price or a count heard in the target language, typed in digits.
  usesDirection: false,
  usesDifficulty: false,
  hasContent: HAS_CONTENT.numbers,
  sampleRound: (pack) => sampleNumberRound(pack, sayerFor(pack)),
  startDraw: (pack) =>
    startNumberDraw(pack, sayerFor(pack), {
      year: new Date().getFullYear(),
    }),
  PlayArea: TicketOffice,
  arcade: { Result: TicketResult, review: ticketReview, hudCombo: true },
  Preview: NumbersPreview,
  HowTo: NumbersHowTo,
};
