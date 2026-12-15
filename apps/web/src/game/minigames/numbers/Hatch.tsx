"use client";

import { FUSE_SEGMENTS } from "@fluency-arcade/core/config/game";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import { numberKindOf } from "@fluency-arcade/core/game/minigames/numbers/numberPrompts";
import {
  type Traveller,
  travellerFace,
} from "@fluency-arcade/core/game/minigames/numbers/ticketOffice";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { LangSpan, wordBreakStyle } from "@/components/LangSpan";
import { Button } from "@/components/ui/Button";

import { ListenIcon } from "../../../components/icons/ListenIcon";
import { useSpokenWord } from "../listening/useSpokenWord";
import { TravellerSprite } from "./Platform";

import styles from "./ticketOffice.module.css";

/** The patience bar's segments: two of the fuse's each. */
const PATIENCE = FUSE_SEGMENTS / 2;

/** Patience left at or under this many segments shows red. */
const PATIENCE_LOW = 3;

/**
 * The traveller at the kiosk's window for one round: they walk up from the queue and
 * ask aloud, their speech bubble is REPLAY (or, with no voice for the
 * language, the words), and their patience under it is the fuse. Once the
 * round is over the bubble shows what they said, and they hop when served or
 * go cross. Mounted once per round, so each round is said afresh.
 */
export function Hatch({
  state,
  pack,
  fuseLit,
  who,
  walkUp,
  onSpoken,
}: {
  state: DuelState;
  pack: LanguagePack;
  fuseLit: number;
  who: Traveller;
  /** They walk up from the queue; the first is already at the window. */
  walkUp: boolean;
  onSpoken: () => void;
}) {
  const t = useTranslations();

  const { round, phase, outcome, promptSpoken } = state;
  const { prompt } = round;
  const kind = numberKindOf(round);
  const { speaking, say, voiceless } = useSpokenWord(
    prompt,
    pack.meta.target.voices,
    onSpoken,
  );
  const live = phase === "playing";
  const face = travellerFace({ phase, outcome, speaking, fuseLit });
  const said = outcome && !live ? outcome.reason : null;

  return (
    <>
      {walkUp ? (
        <span className={`${styles.atWindow} ${styles.walkingIn}`}>
          <TravellerSprite who={who} face="walk" className={styles.walkingUp} />
          <span className={styles.arrived}>
            <TravellerSprite who={who} face={face} />
          </span>
        </span>
      ) : (
        <span className={styles.atWindow}>
          <TravellerSprite who={who} face={face} />
        </span>
      )}
      <div className={styles.bubble}>
        {said ? (
          <LangSpan
            t={prompt}
            className={`${styles.say} ${styles.words} ${said === "correct" ? styles.hit : styles.miss}`}
            style={wordBreakStyle(prompt)}
          />
        ) : (
          <>
            <Button
              silent
              className={`${styles.say} ${voiceless ? styles.words : ""}`}
              aria-label={
                voiceless ? undefined : t(`numbers.replayAria.${kind}`)
              }
              aria-disabled={!live || voiceless}
              onClick={live && !voiceless ? say : undefined}
            >
              {voiceless ? (
                <LangSpan t={prompt} style={wordBreakStyle(prompt)} />
              ) : (
                <>
                  <ListenIcon saying={speaking} className={styles.speaker} />
                  <span>{t("listening.replay")}</span>
                </>
              )}
            </Button>
            <Patience lit={fuseLit} waiting={!promptSpoken} />
          </>
        )}
      </div>
    </>
  );
}

/** The traveller's patience: the fuse, ten segments running down from the right, outlined until the prompt has been said once. */
function Patience({ lit, waiting }: { lit: number; waiting: boolean }) {
  const t = useTranslations();

  const on = Math.ceil(lit / 2);

  return (
    <div
      className={`${styles.patience} ${on <= PATIENCE_LOW ? styles.low : ""} ${waiting ? styles.waiting : ""}`}
      role="meter"
      aria-label={t("timeLeftAria")}
      aria-valuemin={0}
      aria-valuemax={FUSE_SEGMENTS}
      aria-valuenow={lit}
    >
      {Array.from({ length: PATIENCE }, (_, i) => (
        <span key={i} className={i < on ? styles.on : undefined} />
      ))}
    </div>
  );
}
