"use client";

import { answerName } from "@fluency-arcade/core/features/arcade/answerLanguage";
import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";
import { getPackShell } from "@fluency-arcade/core/packs/index";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { useChosenPackId } from "@/features/language/ChosenPack";

import { useGameDifficulty, useSoloSettings } from "./soloSettings";

import a from "./arcade.module.css";

/**
 * What a game's ARCADE card says is set, as on its ready screen's chips:
 * the difficulty, then the language Wordbies is answered in (#1252):
 * NORMAL · KOREAN. The other games have only their difficulty. The page's fallback doesn't know the
 * pack yet: it keeps the line's place empty, so the cards stay one height.
 */
export function CardSettings({ game }: { game: ArcadeGame }) {
  const id = useChosenPackId();

  return id == null ? (
    <span className={`${a.settings} ${a.settingsEmpty}`} />
  ) : (
    <Summary game={game} pack={getPackShell(id)} />
  );
}

function Summary({ game, pack }: { game: ArcadeGame; pack: PackShell }) {
  const t = useTranslations();
  const difficulty = useGameDifficulty(game).value;
  const { direction } = useSoloSettings();
  const name = t(`difficulty.names.${difficulty}`);

  if (game !== "wordbies") {
    return <span className={a.settings}>{name}</span>;
  }

  return (
    <span className={a.settings}>
      {name} · {answerName(pack, direction)}
    </span>
  );
}
