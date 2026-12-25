"use client";

import { AVALANCHE, RULES } from "@fluency-arcade/core/config/game";
import { LETTER_SOUP } from "@fluency-arcade/core/config/letterSoup";
import { ROAD_SIGNS } from "@fluency-arcade/core/config/roadSigns";
import { wordbiesMode } from "@fluency-arcade/core/features/wordbies/wordbiesMode";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { type AnyMinigame, isRoundMinigame } from "@/game/types";

import { SoupSteps } from "../letter-soup/SoupSteps";
import { FindMyLevel } from "../level-check/FindMyLevel";
import { RedPenSteps } from "../red-pen/RedPenSteps";
import { RoadSignsSteps } from "../road-signs/RoadSignsSteps";
import { WordbiesSteps } from "../wordbies/WordbiesSteps";
import { useSoloSettings } from "./soloSettings";

import tm from "../../components/title.module.css";

/** An arcade game's rules, under its round minigame's own, by message key. */
const SHARED_RULES = ["sharedRules.combo", "sharedRules.stages"] as const;

/**
 * HOW TO PLAY for an arcade game, in the dialog its ? chip opens (#823):
 * its illustrated steps, its rules, and FIND MY LEVEL for an account in a
 * game with a difficulty.
 */
export function MinigameHowTo({
  minigame,
  pack,
  difficulty,
  signedIn,
}: {
  minigame: AnyMinigame;
  pack: LanguagePack;
  difficulty: Difficulty;
  signedIn: boolean;
}) {
  const t = useTranslations();
  const { direction } = useSoloSettings();
  // Avalanche run's rule names the time between its checkpoints; the other rules take no values.
  const rule = t(`minigameInfo.${minigame.id}.rule`, {
    seconds: AVALANCHE.checkpointEveryMs / 1000,
  });
  // Combos and stages are a duel's; a minigame with its own screen has neither.
  const shared = isRoundMinigame(minigame) ? SHARED_RULES : [];
  const rules = [
    ...shared.map((key) =>
      t(key, { cap: RULES.comboCap, hearts: RULES.startHearts }),
    ),
    ...(rule ? [rule] : []),
  ];

  return (
    <HowToBody
      steps={<minigame.HowTo pack={pack} opts={{ direction, difficulty }} />}
      rules={rules}
      findMyLevel={
        minigame.usesDifficulty && (
          <FindMyLevel packId={pack.meta.id} signedIn={signedIn} />
        )
      }
    />
  );
}

/** Wordbies' HOW TO PLAY at the chosen difficulty (#1252): its steps, drawn with the run's parts, its rule and FIND MY LEVEL. */
export function WordbiesHowTo({
  pack,
  difficulty,
  signedIn,
}: {
  pack: LanguagePack;
  difficulty: Difficulty;
  signedIn: boolean;
}) {
  const t = useTranslations();
  const { direction } = useSoloSettings();

  return (
    <HowToBody
      steps={
        <WordbiesSteps
          pack={pack}
          direction={direction}
          mode={wordbiesMode(difficulty)}
        />
      }
      rules={[t("wordbies.howTo.rule")]}
      findMyLevel={<FindMyLevel packId={pack.meta.id} signedIn={signedIn} />}
    />
  );
}

/** Letter soup's HOW TO PLAY (#1290): its steps at the chip's difficulty, its rule, how its words run, and FIND MY LEVEL. */
export function SoupHowTo({
  pack,
  difficulty,
  signedIn,
}: {
  pack: LanguagePack;
  difficulty: Difficulty;
  signedIn: boolean;
}) {
  const t = useTranslations();

  return (
    <HowToBody
      steps={<SoupSteps pack={pack} difficulty={difficulty} />}
      rules={[
        t("letterSoup.howTo.rule"),
        LETTER_SOUP.pots[difficulty].diagonal
          ? t("letterSoup.howTo.waysHard")
          : t("letterSoup.howTo.ways"),
      ]}
      findMyLevel={<FindMyLevel packId={pack.meta.id} signedIn={signedIn} />}
    />
  );
}

/** Red pen's HOW TO PLAY (#1308): its steps at the chip's difficulty, a duel's combo and stage rules, its own, and FIND MY LEVEL. */
export function PenHowTo({
  pack,
  difficulty,
  signedIn,
}: {
  pack: LanguagePack;
  difficulty: Difficulty;
  signedIn: boolean;
}) {
  const t = useTranslations();

  return (
    <HowToBody
      steps={<RedPenSteps pack={pack} difficulty={difficulty} />}
      rules={[
        ...SHARED_RULES.map((key) =>
          t(key, { cap: RULES.comboCap, hearts: RULES.startHearts }),
        ),
        t("redPen.howTo.rule"),
      ]}
      findMyLevel={<FindMyLevel packId={pack.meta.id} signedIn={signedIn} />}
    />
  );
}

/** Road signs' HOW TO PLAY (#1318): its steps at the chip's difficulty, a duel's combo rule, its own, and FIND MY LEVEL. */
export function SignsHowTo({
  pack,
  difficulty,
  signedIn,
}: {
  pack: LanguagePack;
  difficulty: Difficulty;
  signedIn: boolean;
}) {
  const t = useTranslations();

  return (
    <HowToBody
      steps={<RoadSignsSteps pack={pack} difficulty={difficulty} />}
      rules={[
        // A stage shortens the sign time, not the time to answer: step 3 says so.
        t("sharedRules.combo", { cap: RULES.comboCap }),
        // HARD's two signs cost one heart between them.
        t(
          ROAD_SIGNS.signs[difficulty] > 1
            ? "roadSigns.howTo.ruleHard"
            : "roadSigns.howTo.rule",
        ),
      ]}
      findMyLevel={<FindMyLevel packId={pack.meta.id} signedIn={signedIn} />}
    />
  );
}

/** The steps, the rules under them and FIND MY LEVEL, in the dialog's ink colours (`tm.settings`). */
function HowToBody({
  steps,
  rules,
  findMyLevel,
}: {
  steps: ReactNode;
  rules: readonly string[];
  findMyLevel: ReactNode;
}) {
  return (
    <div className={`${tm.settings} ${tm.howTo}`}>
      <ol className={tm.steps}>{steps}</ol>
      <ul className={tm.rules}>
        {rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      {findMyLevel}
    </div>
  );
}
