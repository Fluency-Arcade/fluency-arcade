"use client";

import type { ReactNode } from "react";

import { ReadyStart } from "@/features/duel/ReadyStart";

import g from "../../../features/duel/game.module.css";
import r from "./race.module.css";

/** Before START (board Ar64W1ReadyAvalancheDesk): START over the slope, with the game's settings under it. */
export function RaceReady({
  settings,
  onStart,
}: {
  settings: ReactNode;
  onStart: () => void;
}) {
  return (
    <div className={r.ready}>
      <ReadyStart
        onStart={onStart}
        hintClassName={g.sceneHint}
        settings={settings}
      />
    </div>
  );
}

/** The widths of the grey word blocks, in characters: a run's text before START, unreadable (way 1, ghost controls). */
const GHOST_WORDS = [7, 2, 10, 2, 7, 6, 2, 3, 2, 5, 2, 4, 11, 2, 6];

/**
 * Where the run's text goes, before START: grey word-shaped blocks, so the
 * bar already holds the run's answer row and nothing moves on START, but no
 * one can read the text ahead (#823, round 64 way 1).
 */
export function RaceGhost({ sentences }: { sentences: boolean }) {
  return (
    <div className={r.page} aria-hidden="true">
      <span
        className={`${r.text} ${sentences ? r.sentencesText : r.wordsText}`}
      >
        <span className={`${r.lines} ${r.ghost}`}>
          {GHOST_WORDS.map((n, i) => (
            <span key={i} style={{ width: `${String(n * 0.45)}em` }} />
          ))}
        </span>
      </span>
    </div>
  );
}
