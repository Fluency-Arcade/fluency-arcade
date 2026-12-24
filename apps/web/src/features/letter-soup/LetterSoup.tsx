"use client";

import {
  bowlStreak,
  isTodaysBowl,
  NO_DAYS,
} from "@fluency-arcade/core/features/letter-soup/soupDaily";
import type { ArcadeBook, Difficulty } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import type { ReactNode } from "react";

import { useEscape } from "@/lib/useEscape";

import { DuelModeBar } from "../duel/DuelModeBar";
import { ReadyLayer } from "../duel/ReadyStart";
import { useGameBack } from "../duel/useGameBack";
import { SoupBand } from "./SoupBand";
import { useSoupDays } from "./soupDays";
import { SoupGameOver } from "./SoupGameOver";
import { SoupHud } from "./SoupHud";
import { SoupScene } from "./SoupScene";
import { SoupTable } from "./SoupTable";
import { useLetterSoup } from "./useLetterSoup";

import styles from "../duel/game.module.css";
import s from "./letterSoup.module.css";

/**
 * A Letter soup run in the duel frame (#1290): BACK and sound in the bar,
 * then the HUD, the soup stall, and the pot with its clues on the board, or
 * game over in their place. BACK steps back to the ready screen, and
 * leaves for ARCADE from there (#1175). During a bowl Escape lets go of
 * the gold letter, and with none held it is BACK.
 */
export function LetterSoup({
  pack,
  difficulty,
  arcade,
  best,
  onMenu,
  settings,
}: {
  pack: LanguagePack;
  /** The ready screen's difficulty: the greyed pot and clues follow it. */
  difficulty: Difficulty;
  /** What an ordinary run deals from (#1247). */
  arcade: ArcadeBook;
  /** The account's best in this pack; null for a guest. */
  best: number | null;
  onMenu: () => void;
  /** Its row under START on the ready screen (`SoupChips`). */
  settings: ReactNode;
}) {
  const { state, start, toReady, press, release } = useLetterSoup(
    pack,
    difficulty,
    arcade,
    best,
  );
  const kept = useSoupDays(pack.meta.id);
  const { phase, hurtKey, held } = state;
  const nav = useGameBack(phase, { settings, onMenu, toReady });

  useEscape(held === null ? nav.back : release, {
    enabled: phase === "playing",
  });

  const idle = phase === "idle";
  // Before START the day's bowl is still to come; from START on, it is the run's own.
  const todays = idle
    ? kept !== undefined && isTodaysBowl(kept.days, kept.today, difficulty)
    : state.daily !== null;
  const streak = kept ? bowlStreak(kept.days, kept.today) : 0;

  return (
    <main
      className={`${styles.screen} ${styles.arcadeScreen} ${styles.edgeScreen} ${s.screen}`}
    >
      {hurtKey > 0 && (
        <div key={hurtKey} className={styles.hurtFlash} aria-hidden="true" />
      )}
      <DuelModeBar backAria={nav.backAria} onMenu={nav.back} />
      {/* The two jolts are alike; taking turns on each heart lost replays it back to back. */}
      <div
        className={`${styles.board} ${s.board} ${hurtKey ? (hurtKey % 2 ? styles.boardJolt : styles.boardJoltAgain) : ""}`}
      >
        <SoupHud state={state} todays={todays} streak={streak} />
        {/* No sign hangs until this browser's days are read. */}
        <SoupScene state={state} sign={kept && { todays, streak }}>
          <SoupBand state={state} pack={pack} />
        </SoupScene>
        {phase === "gameOver" ? (
          <SoupGameOver
            state={state}
            pack={pack}
            days={kept?.days ?? NO_DAYS}
            onStart={start}
          />
        ) : (
          <SoupTable
            state={state}
            pack={pack}
            difficulty={idle ? difficulty : state.difficulty}
            onPress={press}
          />
        )}
        {idle && <ReadyLayer onStart={start} settings={settings} />}
      </div>
    </main>
  );
}
