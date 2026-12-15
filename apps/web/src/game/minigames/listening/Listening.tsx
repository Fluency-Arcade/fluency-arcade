import {
  sampleTypedListeningRound,
  typedListeningRules,
} from "@fluency-arcade/core/game/minigames/listening/typedListeningRounds";
import { HAS_CONTENT } from "@fluency-arcade/core/game/minigames/shared/content";
import { useTranslations } from "next-intl";

import { HowToStep, StageProgressVisual } from "@/components/HowToParts";
import { wordBreakStyle } from "@/components/LangSpan";

import { ListenIcon } from "../../../components/icons/ListenIcon";
import type { Minigame, ShowcaseProps } from "../../types";
import { DanceOffResult } from "./DanceOffResult";
import { ListeningPlayArea } from "./ListeningPlayArea";

import tm from "@/components/title.module.css";

import styles from "./listening.module.css";

/** The sample word as the player types it, in an open box like the duel's. */
function SampleBox({ pack, className }: ShowcaseProps & { className: string }) {
  const { prompt } = sampleTypedListeningRound(pack);

  return (
    <span
      className={className}
      lang={prompt.lang}
      dir={prompt.dir}
      style={wordBreakStyle(prompt)}
    >
      {prompt.text}
    </span>
  );
}

function ListeningPreview(props: ShowcaseProps) {
  return (
    <span className={tm.preview}>
      <span className={styles.pvSpeaker}>
        <ListenIcon saying className={styles.pvSpeakerIcon} />
      </span>
      <SampleBox {...props} className={styles.pvBox} />
    </span>
  );
}

function ListeningHowTo(props: ShowcaseProps) {
  const t = useTranslations();

  return (
    <>
      <HowToStep
        n={1}
        text={t("minigameInfo.listening.steps.0")}
        visual={<ListenIcon saying className={styles.stepSpeaker} />}
      />
      <HowToStep
        n={2}
        text={t("minigameInfo.listening.steps.1")}
        visual={<SampleBox {...props} className={styles.stepBox} />}
      />
      <HowToStep
        n={3}
        text={t("minigameInfo.listening.steps.2")}
        visual={<StageProgressVisual />}
      />
    </>
  );
}

export const listening: Minigame = {
  ...typedListeningRules,
  // Always hear the target word or sentence and type it.
  usesDirection: false,
  usesDifficulty: true,
  hasContent: HAS_CONTENT.listening,
  PlayArea: ListeningPlayArea,
  // Played as Dance-off on the web (#827).
  arcade: { Result: DanceOffResult },
  Preview: ListeningPreview,
  HowTo: ListeningHowTo,
};
