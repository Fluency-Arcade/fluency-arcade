"use client";

import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";
import { useTranslations } from "next-intl";

import { useChosenPackId } from "@/features/language/ChosenPack";

import { useGameDifficulty } from "./soloSettings";

import a from "./arcade.module.css";

/**
 * What a game's ARCADE tile says is set: its difficulty, as on its ready
 * screen's chip. Wordbies' answer language is on its ready screen only
 * (#1328). The page's fallback doesn't know the pack yet: it keeps the
 * chip's place empty, so the tiles stay one height.
 */
export function CardSettings({ game }: { game: ArcadeGame }) {
  const id = useChosenPackId();

  return id == null ? (
    <span className={`${a.settings} ${a.settingsEmpty}`} />
  ) : (
    <Summary game={game} />
  );
}

function Summary({ game }: { game: ArcadeGame }) {
  const t = useTranslations();
  const difficulty = useGameDifficulty(game).value;

  return (
    <span className={a.settings}>{t(`difficulty.names.${difficulty}`)}</span>
  );
}
