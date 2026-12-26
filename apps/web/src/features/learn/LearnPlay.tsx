"use client";

import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";
import { useTranslations } from "next-intl";

import { enterGame, enterHub } from "@/features/language/server/packChoice";

import { Button } from "../../components/ui/Button";

import l from "./learn.module.css";

/**
 * A language page's PLAY: chooses its pack, as the language step does
 * (ADR 0011), and opens the hub, or on a language game page that `game`'s
 * ready screen. A form, so a press before hydration still goes through.
 * The page's only client code.
 */
export function LearnPlay({
  packId,
  game,
  size,
}: {
  packId: string;
  game?: ArcadeGame;
  size: "hero" | "closing";
}) {
  const t = useTranslations();
  const action = game
    ? enterGame.bind(null, packId, game)
    : enterHub.bind(null, packId);

  return (
    <form action={action} className={l.playForm}>
      <Button
        type="submit"
        className={`${l.play} ${size === "hero" ? l.playHero : l.playClosing}`}
      >
        <svg
          className={l.playIcon}
          viewBox="0 0 6 7"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M0 0h2v7h-2zM2 1h2v5h-2zM4 2h1v3h-1zM5 3h1v1h-1z"
          />
        </svg>
        {t("learn.play")}
      </Button>
    </form>
  );
}
