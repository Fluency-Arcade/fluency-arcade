"use client";

import { RACE_TEXTS } from "@fluency-arcade/core/config/game";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import { useTranslations } from "next-intl";

import { ToggleGroup } from "@/components/ui/ToggleGroup";

import styles from "./raceTextSwitch.module.css";

/** The WORDS / SENTENCES switch before START (board TrReady), Typing race's and Listening's. */
export function RaceTextSwitch({
  label,
  value,
  onChange,
}: {
  /** What the switch picks, read out: the text to type, or to hear. */
  label: string;
  value: RaceText;
  onChange: (text: RaceText) => void;
}) {
  const t = useTranslations();

  return (
    <ToggleGroup
      label={label}
      options={RACE_TEXTS}
      value={value}
      onValueChange={onChange}
      className={styles.textSwitch}
      renderOption={(option) => t(`race.texts.${option}`)}
    />
  );
}
