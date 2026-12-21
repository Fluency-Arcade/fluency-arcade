"use client";

import {
  type AnswerBy,
  answerLang,
  type Difficulty,
  type Direction,
  type WordMixChoice,
} from "@fluency-arcade/core/game/types";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { leavesOnEscape } from "@/lib/keys";
import { useEscape } from "@/lib/useEscape";

import { DuelModeBar } from "../duel/DuelModeBar";
import { KeyboardTip } from "../duel/KeyboardTip.tsx";
import { NamePlate } from "../duel/NamePlate";
import { ReadyLayer } from "../duel/ReadyStart";
import { useKeyboardTip } from "../duel/useKeyboardTip";
import { useWordbies } from "./useWordbies";
import { useWordbiesSounds } from "./useWordbiesSounds";
import { WordbiesGameOver } from "./WordbiesGameOver";
import { WordbiesHud } from "./WordbiesHud";
import { WordbiesOverlay } from "./WordbiesOverlay";
import { WordbiesAnswer } from "./WordbiesPicks";
import { WordbiesScene } from "./WordbiesScene";

import styles from "../duel/game.module.css";
import w from "./wordbies.module.css";

/** Typed, Wordbies' keyboard tip shows once before the first run, as Word Strike's does; PICK has none. */
const TIP_BY = {
  type: { typesAnswers: true },
  pick: {},
  build: {},
} as const satisfies Record<AnswerBy, { typesAnswers?: true }>;

/**
 * A Wordbies run in the duel frame (round 53, option A): BACK and sound in
 * the bar, then the name plate, the HUD and wave bar, the graveyard and the
 * answer input on the board, or game over in their place. Escape is BACK
 * outside a live run. BACK steps back to the ready screen, and leaves for
 * ARCADE from there (#1175).
 */
export function Wordbies({
  pack,
  difficulty,
  direction,
  mix,
  best,
  answerBy,
  topic,
  onMenu,
  settings,
}: {
  pack: LanguagePack;
  difficulty: Difficulty;
  direction: Direction;
  /** An account's WORDS FROM and Wordbook; undefined: the tier list. */
  mix: WordMixChoice | undefined;
  /** The account's best in this pack; null for a guest. */
  best: number | null;
  /** TYPE, or PICK from four (#839). */
  answerBy: AnswerBy;
  /** TOPIC (#593); undefined: ALL. */
  topic: Topic | undefined;
  onMenu: () => void;
  /** Its settings under START on the ready screen (`WordbiesChips`). */
  settings: ReactNode;
}) {
  const t = useTranslations();

  const { state, start, toReady, answer, room } = useWordbies(
    pack,
    difficulty,
    direction,
    mix,
    best,
    answerBy,
    topic,
  );
  const lang = answerLang(
    direction === "toTarget" ? pack.meta.target : pack.meta.base,
  );
  const tip = useKeyboardTip(TIP_BY[answerBy], lang, start);
  const { phase, hurtKey } = state;

  useWordbiesSounds(state);
  const back = phase === "idle" ? onMenu : toReady;

  useEscape(back, { enabled: leavesOnEscape(phase) });

  return (
    <main className={`${styles.screen} ${styles.arcadeScreen} ${w.screen}`}>
      {hurtKey > 0 && (
        <div key={hurtKey} className={styles.hurtFlash} aria-hidden="true" />
      )}
      <DuelModeBar
        backAria={back === onMenu ? t("wordbies.backAria") : undefined}
        onMenu={back}
      />
      {/* The two jolts are alike; taking turns on each heart lost replays it back to back. */}
      <div
        className={`${styles.board} ${w.board} ${hurtKey ? (hurtKey % 2 ? styles.boardJolt : styles.boardJoltAgain) : ""}`}
      >
        <NamePlate name={t("wordbies.name")} />
        <WordbiesHud state={state} />
        {phase === "gameOver" ? (
          <WordbiesGameOver state={state} pack={pack} onStart={tip.onStart} />
        ) : (
          <>
            <WordbiesScene
              state={state}
              label={t("wordbies.sceneAria")}
              overlay={<WordbiesOverlay state={state} />}
              onRoom={room}
            />
            <WordbiesAnswer
              answerBy={answerBy}
              state={state}
              answerLang={lang}
              onAnswer={answer}
            />
          </>
        )}
        {phase === "idle" && (
          <ReadyLayer onStart={tip.onStart} settings={settings} />
        )}
      </div>
      <KeyboardTip language={tip.language} onDone={tip.close} />
    </main>
  );
}
