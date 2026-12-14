import { useTranslations } from "next-intl";

import { multipleChoice } from "@/game/minigames/multiple-choice/MultipleChoice";
import { ChoiceRow } from "@/game/minigames/shared/ChoiceControls";
import type { ControlsProps, StripMinigame } from "@/game/types";

import q from "./dailyQuiz.module.css";

/**
 * The daily challenge's quiz: Multiple choice's rules and record, each
 * round's meaning picked from four laid out two by two, one per row on a
 * phone (board Dl60A*, QUIZ). The day's set deals its rounds (`dailyDraw`).
 */
export const dailyQuiz: StripMinigame = {
  ...multipleChoice,
  Controls: DailyChoices,
};

/** The four meanings, as one named group. */
function DailyChoices(props: ControlsProps) {
  const t = useTranslations();

  return (
    <div role="group" aria-label={t("daily.choicesAria")}>
      <ChoiceRow {...props} className={q.choices} />
    </div>
  );
}
