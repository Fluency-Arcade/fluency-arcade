"use client";

import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import { useTranslations } from "next-intl";

import { ReadyStart } from "@/features/duel/ReadyStart";

import { TextSwitch } from "../shared/TextSwitch";

import r from "./race.module.css";

/** Before START (board Av61AReady): the WORDS / SENTENCES switch over START, and how to play. */
export function RaceReady({
  text,
  onText,
  onStart,
}: {
  text: RaceText;
  onText: (text: RaceText) => void;
  onStart: () => void;
}) {
  const t = useTranslations();

  return (
    <div className={r.ready}>
      <TextSwitch label={t("race.textLabel")} value={text} onChange={onText} />
      <ReadyStart onStart={onStart} />
      <p className={r.howTo}>{t("race.howTo")}</p>
    </div>
  );
}
