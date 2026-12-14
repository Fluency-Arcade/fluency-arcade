"use client";

import { LEVEL_CHECK } from "@fluency-arcade/core/config/game";
import {
  type Band,
  levelCheck,
  type LevelCheckAction,
  type LevelCheckState,
} from "@fluency-arcade/core/features/level-check/levelCheck";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import { getPackShell, loadPack } from "@fluency-arcade/core/packs/index";
import { use, useReducer, useTransition } from "react";

import { useSoloSettings } from "@/features/single-player/soloSettings";

import { packVars } from "../../components/packVars";
import { PortalRoot } from "../../components/ui/PortalRoot";
import { BandStep } from "./BandStep";
import { LevelBar } from "./LevelBar";
import { levelNudges } from "./levelNudges";
import { QuickStep } from "./QuickStep";
import { ResultStep } from "./ResultStep";
import { finishLevelCheck } from "./server/levelCheckDone";
import { WhereStep } from "./WhereStep";

import n from "../../components/nav.module.css";
import styles from "../duel/game.module.css";
import l from "./level.module.css";

/** Where the check is taken: `/`'s first visit (SKIP), or a retake from the Single player area (BACK). */
export type LevelPlace = "first" | "retake";

const WHERE: LevelCheckState = { step: "where" };

/**
 * The level check (#769, boards Lv59BDesk and Lv59BPhone): WHERE ARE YOU?,
 * the word bands, the quick check and the result, which sets this
 * browser's difficulty and starts the game over nudges. SKIP or the end
 * set its cookie and open the hub, or the Single player area after a retake.
 * Suspends until the pack's words have loaded; `madeUp` is the pack's
 * made-up words, read on the server.
 */
export function LevelCheck({
  packId,
  madeUp,
  place,
}: {
  packId: string;
  madeUp: string[];
  place: LevelPlace;
}) {
  // One promise per pack (`loadPack` shares it), so `use` waits once.
  const pack = use(loadPack(packId));
  const deck = { pack, madeUp };
  const [state, dispatch] = useReducer(
    (s: LevelCheckState, a: LevelCheckAction) => levelCheck(deck, s, a),
    WHERE,
  );
  const [leaving, startLeaving] = useTransition();
  const { setDifficulty } = useSoloSettings();

  /** Sets the difficulty found (none on SKIP) and leaves the check. */
  const finish = (difficulty: Difficulty | null) => {
    if (leaving) {
      return;
    }

    if (difficulty) {
      setDifficulty(difficulty);
      levelNudges.set(String(LEVEL_CHECK.nudgeGames));
    }

    startLeaving(async () => {
      await finishLevelCheck(place);
    });
  };

  const begin = (band: Band | null) => {
    if (leaving) {
      return;
    }

    if (band === null) {
      finish("easy");

      return;
    }

    dispatch({ type: "begin", band, seed: String(Math.random()) });
  };

  return (
    <PortalRoot
      className={`${styles.page} ${n.menuScale}`}
      style={packVars(getPackShell(packId))}
    >
      <div className={`${n.screen} ${l.frame}`}>
        <LevelBar step={state.step} place={place} onSkip={() => finish(null)} />
        <main className={l.main}>
          {state.step === "where" && (
            <WhereStep pack={pack} busy={leaving} onContinue={begin} />
          )}
          {state.step === "band" && (
            <BandStep
              key={state.band}
              pack={pack}
              state={state}
              onToggle={(id) => dispatch({ type: "toggle", id })}
              onNext={() => dispatch({ type: "next" })}
            />
          )}
          {state.step === "quick" && (
            <QuickStep
              pack={pack}
              state={state}
              onAnswer={(option) => dispatch({ type: "answer", option })}
            />
          )}
          {state.step === "result" && (
            <ResultStep state={state} busy={leaving} onStart={finish} />
          )}
        </main>
      </div>
    </PortalRoot>
  );
}
