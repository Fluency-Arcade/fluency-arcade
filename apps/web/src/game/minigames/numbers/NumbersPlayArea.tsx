"use client";

import { numberKindOf } from "@fluency-arcade/core/game/minigames/numbers/numberPrompts";
import type { NumberKind, Round } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { wordBreakStyle } from "@/components/LangSpan";
import { Button } from "@/components/ui/Button";
import { FuseBar } from "@/features/duel/FuseBar";

import { ListenIcon } from "../../../components/icons/ListenIcon";
import type { PlayAreaProps } from "../../types";
import { useSpokenWord } from "../listening/useSpokenWord";
import { AnswerBoxes } from "./AnswerBoxes";

import styles from "./numbers.module.css";

/**
 * Numbers' board while a round is on (round 57, board D, centre stage): the
 * kind and its question, REPLAY, the fuse, and the answer boxes in one
 * column. No result line: the boxes show the outcome.
 */
export function NumbersPlayArea({
  state,
  pack,
  fuseLit,
  onSubmit,
  onSpoken,
}: PlayAreaProps) {
  const t = useTranslations();

  const { round, phase, outcome, promptSpoken, rounds } = state;
  const kind = numberKindOf(round);
  // The round's number, so each round is said afresh and its boxes start empty.
  const roundNo = rounds.length - (outcome ? 1 : 0);

  return (
    <div className={styles.play}>
      <p className={styles.ask}>
        <span className={styles.kind}>{t(`numbers.kinds.${kind}`)}</span>
        <span>{t(`numbers.asks.${kind}`)}</span>
      </p>
      <Replay
        key={roundNo}
        round={round}
        kind={kind}
        pack={pack}
        live={phase === "playing"}
        onSpoken={onSpoken}
      />
      <FuseBar
        lit={fuseLit}
        active
        waiting={!promptSpoken}
        className={styles.fuse}
      />
      <AnswerBoxes
        round={round}
        roundNo={roundNo}
        phase={phase}
        outcome={outcome}
        onSubmit={onSubmit}
      />
    </div>
  );
}

/**
 * REPLAY: says the time or date as the round opens and again on each press.
 * With no voice for the language it shows the words instead, so the round can
 * still be played. Mounted once per round.
 */
function Replay({
  round,
  kind,
  pack,
  live,
  onSpoken,
}: {
  round: Round;
  kind: NumberKind;
  pack: LanguagePack;
  live: boolean;
  onSpoken: () => void;
}) {
  const t = useTranslations();

  const { prompt } = round;
  const { speaking, say, voiceless } = useSpokenWord(
    prompt,
    pack.meta.target.voices,
    onSpoken,
  );

  return (
    <Button
      silent
      className={`${styles.replay} ${speaking ? styles.saying : ""}`}
      aria-label={voiceless ? undefined : t(`numbers.replayAria.${kind}`)}
      aria-disabled={!live || voiceless}
      onClick={live && !voiceless ? say : undefined}
    >
      {voiceless ? (
        <span
          className={styles.written}
          lang={prompt.lang}
          dir={prompt.dir}
          style={wordBreakStyle(prompt)}
        >
          {prompt.text}
        </span>
      ) : (
        <>
          <ListenIcon saying={speaking} className={styles.speaker} />
          <span>{t("listening.replay")}</span>
        </>
      )}
    </Button>
  );
}
