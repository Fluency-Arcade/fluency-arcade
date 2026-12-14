"use client";

import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import { useTranslations } from "next-intl";

import { TextSwitch } from "../shared/TextSwitch";
import { listeningTextSetting } from "./useListeningText";

/** Listening's WORDS / SENTENCES switch over START, Typing race's look, remembered on its own. */
export function ListeningTextSwitch({ value }: { value: RaceText }) {
  const t = useTranslations();

  return (
    <TextSwitch
      label={t("listening.textLabel")}
      value={value}
      onChange={listeningTextSetting.set}
    />
  );
}
