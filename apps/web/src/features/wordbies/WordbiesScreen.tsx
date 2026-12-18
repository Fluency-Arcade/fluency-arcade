"use client";

import { wordbiesBest } from "@fluency-arcade/core/features/wordbies/wordbies";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { useRouter } from "next/navigation";
import { use } from "react";

import {
  useGameDifficulty,
  useSoloSettings,
} from "@/features/arcade/soloSettings";
import { useWordsFrom } from "@/features/arcade/wordsFrom";
import { useViewportHeight, viewportVars } from "@/lib/useViewportHeight";

import { packVars } from "../../components/packVars";
import { useScreenAccount } from "../../components/ScreenAccount";
import { PortalRoot } from "../../components/ui/PortalRoot";
import { useAnswerBy } from "../arcade/answerSettings";
import { WordbiesChips } from "../arcade/GameChips";
import { useTopic } from "../arcade/topicSetting";
import { StartHeld } from "../duel/ReadyStart";
import { useChosenPack } from "../language/ChosenPack";
import { Wordbies } from "./Wordbies";

import styles from "../duel/game.module.css";

/**
 * `/arcade/wordbies`: a Wordbies run in the chosen pack, at Wordbies' own
 * difficulty, Word Strike's direction and, for an account, Wordbies' own
 * WORDS FROM (#785, #823) and TOPIC (#593). It suspends
 * until the pack's words arrive, inside the page's Suspense, whose fallback
 * is the run's skeleton.
 */
export function WordbiesScreen() {
  const router = useRouter();
  const shell = useChosenPack();
  const pack = use(loadPack(shell.meta.id));
  const difficulty = useGameDifficulty("wordbies").value;
  const { direction } = useSoloSettings();
  const visible = useViewportHeight();
  const { user, bests } = useScreenAccount();
  const wordsFrom = useWordsFrom("wordbies", shell.meta.id, pack, user != null);
  const answerBy = useAnswerBy("wordbies", "words").value;
  const topic = useTopic("wordbies", pack, "words").played;

  return (
    <PortalRoot
      className={styles.page}
      style={{ ...packVars(shell), ...viewportVars(visible) }}
    >
      <StartHeld value={wordsFrom?.waiting ?? false}>
        <Wordbies
          pack={pack}
          difficulty={difficulty}
          direction={direction}
          mix={wordsFrom?.mix}
          // An account with no run yet has a best of 0, as in a duel.
          best={bests && wordbiesBest(bests)}
          answerBy={answerBy}
          topic={topic}
          onMenu={() => router.push("/arcade")}
          settings={<WordbiesChips pack={pack} signedIn={user != null} />}
        />
      </StartHeld>
    </PortalRoot>
  );
}
