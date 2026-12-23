"use client";

import { DIRECTIONS, WORDBIES_ID } from "@fluency-arcade/core/config/game";
import { wordbiesBest } from "@fluency-arcade/core/features/wordbies/wordbies";
import { gameHref } from "@fluency-arcade/core/game/gamePaths";
import { playedTopic } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { useRouter, useSearchParams } from "next/navigation";
import { use, useEffect } from "react";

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
 * WORDS FROM (#785, #823) and TOPIC (#593). A `?topic=` the pack offers
 * (FOCUS TODAY's WEAKEST TOPIC, #1033) is saved as its TOPIC, and a
 * `?direction=` or `?answer=` (TRIPS YOU UP, #592) as its direction or
 * ANSWER BY. It suspends
 * until the pack's words arrive, inside the page's Suspense, whose fallback
 * is the run's skeleton.
 */
export function WordbiesScreen() {
  const router = useRouter();
  const shell = useChosenPack();
  const pack = use(loadPack(shell.meta.id));
  const difficulty = useGameDifficulty("wordbies").value;
  const { direction, setDirection } = useSoloSettings();
  const visible = useViewportHeight();
  const { user, stats } = useScreenAccount();
  const bests = use(stats)?.bests ?? null;
  const wordsFrom = useWordsFrom("wordbies", shell.meta.id, pack, user != null);
  const answer = useAnswerBy("wordbies", "words");
  const { topic, set: setTopic } = useTopic("wordbies", pack, "words");
  const params = useSearchParams();
  const askedTopic = params.get("topic");
  const askedDirection = params.get("direction");
  const askedAnswer = params.get("answer");
  const { steps, set: setAnswerBy } = answer;

  // The params then leave the address, so a reload or a shared link doesn't
  // undo a setting the player picks later; an unknown value is dropped unsaved.
  useEffect(() => {
    if (
      askedTopic === null &&
      askedDirection === null &&
      askedAnswer === null
    ) {
      return;
    }

    const offered = askedTopic && playedTopic(pack, askedTopic, "words");
    const way = DIRECTIONS.find((d) => d === askedDirection);
    const by = steps.find((a) => a === askedAnswer);

    if (offered) {
      setTopic(offered);
    }

    if (way) {
      setDirection(way);
    }

    if (by) {
      setAnswerBy(by);
    }

    router.replace(gameHref(WORDBIES_ID), { scroll: false });
  }, [
    askedTopic,
    askedDirection,
    askedAnswer,
    pack,
    router,
    setTopic,
    setDirection,
    setAnswerBy,
    steps,
  ]);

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
          answerBy={answer.value}
          topic={topic}
          onMenu={() => router.push("/arcade")}
          settings={<WordbiesChips pack={pack} signedIn={user != null} />}
        />
      </StartHeld>
    </PortalRoot>
  );
}
