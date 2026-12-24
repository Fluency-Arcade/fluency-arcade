"use client";

import { DIRECTIONS, WORDBIES_ID } from "@fluency-arcade/core/config/game";
import { wordbiesBest } from "@fluency-arcade/core/features/wordbies/wordbies";
import { gameHref } from "@fluency-arcade/core/game/gamePaths";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { useRouter, useSearchParams } from "next/navigation";
import { use, useEffect } from "react";

import { useArcadeBook } from "@/features/arcade/arcadeBook";
import {
  useGameDifficulty,
  useSoloSettings,
} from "@/features/arcade/soloSettings";
import { useViewportHeight, viewportVars } from "@/lib/useViewportHeight";

import { packVars } from "../../components/packVars";
import { useScreenAccount } from "../../components/ScreenAccount";
import { PortalRoot } from "../../components/ui/PortalRoot";
import { useAnswerBy } from "../arcade/answerSettings";
import { WordbiesChips } from "../arcade/GameChips";
import { StartHeld } from "../duel/ReadyStart";
import { useChosenPack } from "../language/ChosenPack";
import { Wordbies } from "./Wordbies";

import styles from "../duel/game.module.css";

/**
 * `/arcade/wordbies`: a Wordbies run in the chosen pack, at Wordbies' own
 * difficulty and Word Strike's direction, from the arcade's words (#1247).
 * A `?direction=` or `?answer=` (TRIPS YOU UP, #592) is saved as its
 * direction or ANSWER BY. It suspends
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
  const book = useArcadeBook(shell.meta.id, user != null);
  const answer = useAnswerBy("wordbies", "words");
  const params = useSearchParams();
  const askedDirection = params.get("direction");
  const askedAnswer = params.get("answer");
  const { steps, set: setAnswerBy } = answer;

  // The params then leave the address, so a reload or a shared link doesn't
  // undo a setting the player picks later; an unknown value is dropped unsaved.
  useEffect(() => {
    if (askedDirection === null && askedAnswer === null) {
      return;
    }

    const way = DIRECTIONS.find((d) => d === askedDirection);
    const by = steps.find((a) => a === askedAnswer);

    if (way) {
      setDirection(way);
    }

    if (by) {
      setAnswerBy(by);
    }

    router.replace(gameHref(WORDBIES_ID), { scroll: false });
  }, [askedDirection, askedAnswer, router, setDirection, setAnswerBy, steps]);

  return (
    <PortalRoot
      className={styles.page}
      style={{ ...packVars(shell), ...viewportVars(visible) }}
    >
      <StartHeld value={book.waiting}>
        <Wordbies
          pack={pack}
          difficulty={difficulty}
          direction={direction}
          arcade={book.arcade}
          // An account with no run yet has a best of 0, as in a duel.
          best={bests && wordbiesBest(bests)}
          answerBy={answer.value}
          onMenu={() => router.push("/arcade")}
          settings={<WordbiesChips pack={pack} signedIn={user != null} />}
        />
      </StartHeld>
    </PortalRoot>
  );
}
