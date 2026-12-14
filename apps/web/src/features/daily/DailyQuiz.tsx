import { useTranslations } from "next-intl";

import { multipleChoice } from "@/game/minigames/multiple-choice/MultipleChoice";
import { ChoiceRow } from "@/game/minigames/shared/ChoiceControls";
import type {
  ControlsProps,
  PromptFrameProps,
  StripMinigame,
} from "@/game/types";

import { DailySay, ItemKindTag } from "./DailySay";

import q from "./dailyQuiz.module.css";

/**
 * The daily challenge's quiz: Multiple choice's rules and record, each
 * round's meaning picked from four laid out two by two, one per row on a
 * phone (board Dl60A*, QUIZ). The day's set deals its rounds (`dailyDraw`).
 */
export const dailyQuiz: StripMinigame = {
  ...multipleChoice,
  Controls: DailyChoices,
  PromptFrame: DailyPrompt,
};

/**
 * The prompt with its PHRASE or WORD tag over it and the speaker beside it.
 * The speaker is keyed by the round, so a saying cut off by the round's end
 * leaves nothing lit on the next.
 */
function DailyPrompt({ round, children }: PromptFrameProps) {
  if (!round.itemKind) {
    return children;
  }

  return (
    <>
      <ItemKindTag kind={round.itemKind} />
      <span className={q.promptRow}>
        {children}
        <DailySay key={round.promptId} prompt={round.prompt} />
      </span>
    </>
  );
}

/** The four meanings, as one named group. */
function DailyChoices(props: ControlsProps) {
  const t = useTranslations();

  return (
    <div role="group" aria-label={t("daily.choicesAria")}>
      <ChoiceRow {...props} className={q.choices} />
    </div>
  );
}
