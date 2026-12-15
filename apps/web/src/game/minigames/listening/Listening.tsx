import {
  sampleTypedListeningRound,
  typedListeningRules,
} from "@fluency-arcade/core/game/minigames/listening/typedListeningRounds";
import { HAS_CONTENT } from "@fluency-arcade/core/game/minigames/shared/content";
import { useTranslations } from "next-intl";

import { HowToStep } from "@/components/HowToParts";
import { wordBreakStyle } from "@/components/LangSpan";
import { HeartRow } from "@/components/ui/PixelHeart";

import { ListenIcon } from "../../../components/icons/ListenIcon";
import type { Minigame, ShowcaseProps } from "../../types";
import { DanceOffResult } from "./DanceOffResult";
import { ListeningPlayArea } from "./ListeningPlayArea";

import styles from "./listening.module.css";

/** The sample word as the answer, on a tile that fits typing, picking and building it alike. */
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
        visual={<SampleBox {...props} className={styles.stepTile} />}
      />
      <HowToStep
        n={3}
        text={t("minigameInfo.listening.steps.2")}
        visual={
          <span aria-hidden="true">
            <HeartRow
              count={1}
              max={2}
              color="var(--player)"
              breakingIndex={null}
              fxKey={0}
              label=""
            />
          </span>
        }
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
  HowTo: ListeningHowTo,
};
