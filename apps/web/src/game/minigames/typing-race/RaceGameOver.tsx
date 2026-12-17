import { missedStudyIds } from "@fluency-arcade/core/features/study/studySets";
import {
  raceScore,
  type RaceState,
} from "@fluency-arcade/core/game/minigames/typing-race/race";
import {
  raceMisses,
  raceRounds,
} from "@fluency-arcade/core/game/minigames/typing-race/raceRounds";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { GameOverCoach } from "@/features/coach/GameOverCoach";
import { GameOverPanel } from "@/features/duel/GameOverPanel";
import { LevelNudge } from "@/features/level-check/LevelNudge";

import { AvalancheStrip } from "./AvalancheScene";
import { RaceReview } from "./RaceReview";

import go from "@/features/duel/gameOver.module.css";

import r from "./race.module.css";

/**
 * A run's game over (boards Av61AOver and Av61AOverCaught) on the shared
 * panel: Stik at the lodge under TIME'S UP, or in the snow under GAME OVER
 * once it caught him, the WPM and accuracy with GOT AWAY or CAUGHT, the
 * words typed, START to play again, Stik's tip, then the mistyped words to
 * review.
 */
export function RaceGameOver({
  state,
  caught,
  pack,
  signedIn,
  onStart,
  onOpenSignIn,
}: {
  state: RaceState;
  /** Whether the snow caught Stik, which ended the run. */
  caught: boolean;
  pack: LanguagePack;
  signedIn: boolean;
  onStart: () => void;
  onOpenSignIn: () => void;
}) {
  const t = useTranslations();

  const { wpm, accuracy, finished } = raceScore(state);
  const misses = raceMisses(state);
  const rounds = raceRounds(state);

  return (
    <>
      <AvalancheStrip caught={caught} />
      <GameOverPanel
        // The run's own review list stands in for the rounds lost.
        state={{
          rounds: [],
          score: wpm,
          practice: false,
          newBest: state.newBest,
        }}
        pack={pack}
        onStart={onStart}
        title={caught ? t("gameOver") : t("race.timesUp")}
        result={
          <RaceResult
            wpm={wpm}
            accuracy={accuracy}
            caught={caught}
            newBest={state.newBest}
          />
        }
        detail={<RaceWords finished={finished} state={state} />}
        nudge={
          <LevelNudge
            game="typing-race"
            rounds={rounds.length}
            right={rounds.filter((r) => r.right).length}
          />
        }
        coach={
          <GameOverCoach
            game={{
              startedAt: state.startedAt,
              rounds,
              newBest: state.newBest,
              dailyDone: null,
            }}
            pack={pack}
            signedIn={signedIn}
            daily={null}
            onOpenSignIn={onOpenSignIn}
          />
        }
        review={misses.length > 0 && <RaceReview misses={misses} pack={pack} />}
        missed={{
          itemIds: missedStudyIds(
            pack,
            misses.map((m) => m.piece.itemId),
          ),
          from: "typing-race",
        }}
      />
    </>
  );
}

/** Under the result: the words typed, and the account's best unless this run beat it. */
function RaceWords({
  finished,
  state,
}: {
  finished: number;
  state: Pick<RaceState, "best" | "newBest">;
}) {
  const t = useTranslations();

  return (
    <span className={r.overWords}>
      {finished === 1 ? t("race.oneWord") : t("race.words", { n: finished })}
      {state.best != null &&
        !state.newBest &&
        ` · ${t("race.best", { n: state.best })}`}
    </span>
  );
}

/** The run's WPM and accuracy, GOT AWAY or CAUGHT, and NEW BEST. */
function RaceResult({
  wpm,
  accuracy,
  caught,
  newBest,
}: {
  wpm: number;
  accuracy: number;
  caught: boolean;
  newBest: boolean;
}) {
  const t = useTranslations();

  return (
    <>
      {t("race.result", { wpm, accuracy })}
      <span className={`${r.verdict} ${caught ? r.caughtVerdict : ""}`}>
        {caught ? t("race.caught") : t("race.gotAway")}
      </span>
      {newBest && <span className={go.newBest}>{t("newBest")}</span>}
    </>
  );
}
