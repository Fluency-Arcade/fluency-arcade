"use client";

import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";
import { getPackShell } from "@fluency-arcade/core/packs/index";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { useChosenPackId } from "@/features/language/ChosenPack";
import { listeningTextSetting } from "@/game/minigames/listening/useListeningText";
import { raceTextSetting } from "@/game/minigames/typing-race/raceTextSetting";

import {
  type DifficultyGame,
  useGameDifficulty,
  useSoloSettings,
} from "./soloSettings";

import a from "./arcade.module.css";

/**
 * What a game's ARCADE card says is set, as on its ready screen's chips:
 * the difficulty, then Wordbies' direction or the game's text. Ticket
 * office has nothing to set, and the page's fallback doesn't know the pack
 * yet: both keep the line's place empty, so the cards stay one height.
 */
export function CardSettings({ game }: { game: ArcadeGame }) {
  const id = useChosenPackId();

  return id == null || game === "numbers" ? (
    <span className={`${a.settings} ${a.settingsEmpty}`} />
  ) : (
    <Summary game={game} pack={getPackShell(id)} />
  );
}

function Summary({ game, pack }: { game: DifficultyGame; pack: PackShell }) {
  const t = useTranslations();
  const difficulty = useGameDifficulty(game).value;
  const { direction } = useSoloSettings();
  const raceText = raceTextSetting.useValue();
  const listeningText = listeningTextSetting.useValue();
  const { base, target } = pack.meta;
  const [from, to] = direction === "toTarget" ? [base, target] : [target, base];
  const second =
    game === "wordbies"
      ? t("readyChips.direction", {
          from: from.code.toUpperCase(),
          to: to.code.toUpperCase(),
        })
      : t(`race.texts.${game === "listening" ? listeningText : raceText}`);

  return (
    <span className={a.settings}>
      {t(`difficulty.names.${difficulty}`)} · {second}
    </span>
  );
}
