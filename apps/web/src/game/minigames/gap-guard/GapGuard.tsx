import {
  buildGapRound,
  gapGuardRules,
  gapsByItem,
} from "@fluency-arcade/core/game/minigames/gap-guard/gapGuardRounds";
import { HAS_CONTENT } from "@fluency-arcade/core/game/minigames/shared/content";
import type { Round } from "@fluency-arcade/core/game/types";
import { shuffle } from "@fluency-arcade/core/lib/random";
import { askableGaps } from "@fluency-arcade/core/packs/index";
import type { GapPrompt, LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { HowToStep, StageProgressVisual } from "@/components/HowToParts";

import type { ShowcaseProps, StripMinigame } from "../../types";
import { ChoiceControls } from "../shared/ChoiceControls";

import tm from "@/components/title.module.css";

/** A solo round shuffles its options; the preview and how-to keep the pack's order. */
const buildRound = (
  pack: LanguagePack,
  gap: GapPrompt,
  shuffleOptions: boolean,
): Round =>
  buildGapRound(pack, gap, shuffleOptions ? shuffle(gap.options) : gap.options);

function GapGuardHowTo({ pack }: ShowcaseProps) {
  const t = useTranslations();

  const round = buildRound(pack, askableGaps(pack)[0], false);
  const { lang, dir } = round.prompt;

  return (
    <>
      <HowToStep
        n={1}
        text={t("minigameInfo.gap-guard.steps.0")}
        visual={
          <span
            className={`${tm.stepPrompt} ${tm.stepSentence}`}
            lang={lang}
            dir={dir}
          >
            {round.gap?.before}
            <span className={tm.stepBlank}>{"\u00A0"}</span>
            {round.gap?.after}
          </span>
        }
      />
      <HowToStep
        n={2}
        text={t("minigameInfo.gap-guard.steps.1")}
        visual={(round.options ?? []).map((o) => (
          <span
            key={o}
            lang={lang}
            dir={dir}
            className={`${tm.stepChip} ${o === round.reveal.text ? tm.stepChipOn : ""}`}
          >
            {o}
          </span>
        ))}
      />
      <HowToStep
        n={3}
        text={t("minigameInfo.gap-guard.steps.2")}
        visual={<StageProgressVisual />}
      />
    </>
  );
}

export const gapGuard: StripMinigame = {
  ...gapGuardRules,
  usesDirection: false,
  usesDifficulty: true,
  hasContent: HAS_CONTENT["gap-guard"],
  practiceItems: (pack, missedItemIds) => {
    const byItem = gapsByItem(askableGaps(pack));

    return missedItemIds.filter((id) => byItem.has(id));
  },
  Controls: ChoiceControls,
  HowTo: GapGuardHowTo,
};
