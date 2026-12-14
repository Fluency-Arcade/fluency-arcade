"use client";

import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import { useTranslations } from "next-intl";

import { ReadyStart } from "@/features/duel/ReadyStart";

import { RaceTextSwitch } from "./RaceTextSwitch";

import r from "./race.module.css";

/** Before START (board TrReady): the WORDS / SENTENCES switch over START. */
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
      <RaceTextSwitch
        label={t("race.textLabel")}
        value={text}
        onChange={onText}
      />
      <ReadyStart onStart={onStart} />
    </div>
  );
}
