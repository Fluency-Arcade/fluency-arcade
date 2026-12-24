"use client";

import { LETTER_SOUP } from "@fluency-arcade/core/config/letterSoup";
import type { SoupState } from "@fluency-arcade/core/features/letter-soup/soupRun";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";
import type { CSSProperties, ReactNode } from "react";

import { Stik } from "../coach/Stik.tsx";

import styles from "../duel/game.module.css";
import s from "./letterSoup.module.css";

/** The soup bowl's sheet: an empty bowl, then a ladle more in each of its frames. */
const BOWL_LEVELS = 6;

/** Bowls drawn on the counter: more than the widest screen shows before they scroll off its left. */
const COUNTER_BOWLS = 30;

/** What the stall's sign reads: TODAY'S BOWL, or the bowl streak. */
export interface SoupSign {
  todays: boolean;
  streak: number;
}

type SceneState = Pick<SoupState, "band" | "bowl" | "pots" | "dealt" | "found">;

/** The hat's frames for each of Stik's poses here. */
const HAT = {
  idle: s.hatIdle,
  right: s.hatRight,
  miss: s.hatMiss,
} as const;

/**
 * Stik in his chef's hat, his ladle and the stock pot: he cheers as a bowl
 * is cleared and winces at TIME UP while the pot boils over, and ladles
 * soup for each word found.
 */
function Chef({ state }: { state: SceneState }) {
  const { band, pots, found } = state;
  const pose =
    band?.kind === "timeUp"
      ? "miss"
      : band?.kind === "cleared"
        ? "right"
        : "idle";
  // A reaction plays over its band, then Stik idles.
  const reactMs =
    pose === "miss" ? LETTER_SOUP.timeUpMs : LETTER_SOUP.bowlBandMs;

  return (
    <>
      {/* Keyed so the hat's frames start with Stik's own. */}
      <span
        key={`${pots}-${pose}`}
        className={s.chef}
        style={{ "--react": `${reactMs}ms` } as CSSProperties}
      >
        <Stik pose={pose} reactMs={reactMs} className={s.stik} />
        <span className={`${s.hat} ${HAT[pose]}`} />
      </span>
      <span
        key={`ladle-${pots}-${found.length}`}
        className={`${s.ladle} ${found.length > 0 ? s.ladling : ""}`}
      />
      <span
        className={`${s.stockPot} ${band?.kind === "timeUp" ? s.boilingOver : ""}`}
      />
    </>
  );
}

/** One bowl on the counter per bowl cleared this run, then the one being filled: a ladle more for each word found. */
function CounterBowls({ state }: { state: SceneState }) {
  const { dealt, found, band, bowl } = state;
  const served = Math.min(bowl - 1, COUNTER_BOWLS);
  // A cleared bowl has joined the row: the next one waits, empty.
  const level =
    dealt && band?.kind !== "cleared"
      ? Math.round((found.length * BOWL_LEVELS) / dealt.pot.placed.length)
      : 0;

  return (
    <span className={s.bowls}>
      {/* Index keys: bowls are only ever added at the end. */}
      {Array.from({ length: served }, (_, i) => (
        <span
          key={i}
          className={s.bowl}
          style={{ "--level": BOWL_LEVELS } as CSSProperties}
        />
      ))}
      <span className={s.bowl} style={{ "--level": level } as CSSProperties} />
    </span>
  );
}

/** The band on the stall's wall between two bowls: BOWL n with the pack's stage-clear phrase, or TIME UP. */
export function SceneBand({
  state,
  pack,
}: {
  state: Pick<SoupState, "band" | "bowl" | "pots">;
  pack: PackShell;
}) {
  const t = useTranslations();

  const { band, bowl, pots } = state;
  const { target } = pack.meta;

  return (
    <div className={s.bandSlot} role="status" aria-live="polite">
      {band && (
        <div
          key={`${pots}-${band.kind}`}
          className={`${s.band} ${band.kind === "cleared" ? styles.bandStage : styles.bandWrong}`}
        >
          <span className={styles.bandLabel}>
            {band.kind === "cleared"
              ? t("letterSoup.bowl", { n: bowl })
              : t("timeUp")}
          </span>
          {band.kind === "cleared" && (
            <span
              className={`${styles.bandWord} ${s.bandWord}`}
              lang={target.code}
              dir={target.dir}
            >
              {pack.feedback.stageClear ?? pack.feedback.correct}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * The soup stall over the pot (#1290): the awning and wall, Stik at the
 * counter with his ladle and stock pot, the bowls served this run, the
 * lantern, and the sign hanging from the awning. Only the sign and the
 * band (`SceneBand`, its children) are read out; the rest is a picture.
 */
export function SoupScene({
  state,
  sign,
  children,
}: {
  state: SceneState;
  /** Undefined until this browser's days are read: no sign hangs yet. */
  sign: SoupSign | undefined;
  children?: ReactNode;
}) {
  const t = useTranslations();

  return (
    <div className={s.scene}>
      <span className={s.art} aria-hidden="true">
        <span className={s.lantern} />
        <Chef state={state} />
        <span className={s.counter} />
        <CounterBowls state={state} />
      </span>
      {sign && (sign.todays || sign.streak > 0) && (
        <span className={`${s.sign} ${sign.todays ? s.signToday : ""}`}>
          {sign.todays
            ? t("letterSoup.todaysBowl")
            : t("letterSoup.day", { n: sign.streak })}
        </span>
      )}
      {children}
    </div>
  );
}
