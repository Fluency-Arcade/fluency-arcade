"use client";

import {
  type ArcadeGame,
  isSpoken,
} from "@fluency-arcade/core/features/arcade/arcadeGames";
import { gameHref } from "@fluency-arcade/core/game/gamePaths";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { ChevronIcon } from "../../components/icons/ChevronIcon";
import { HeadphonesIcon } from "../../components/icons/HeadphonesIcon";
import { CardSettings } from "./CardSettings";
import { useArcadeVoice } from "./useArcadeVoice";

import a from "./arcade.module.css";

/**
 * One game's card on the ARCADE page (round 64, `Ar64BDesk`): `head` (its
 * number key, art and name), its line, the account's `best`, PLAY and what
 * its settings are, with a spoken game's headphones mark (#1036). A
 * spoken game with no voice for the language on this device is dimmed,
 * says so, and opens nothing (`Ar64BNoVoiceDesk`).
 */
export function ArcadeCard({
  game,
  head,
  line,
  best,
}: {
  game: ArcadeGame;
  head: ReactNode;
  line: string;
  /** The account's BEST plate; null for a guest and in the page's fallback. */
  best: ReactNode;
}) {
  const t = useTranslations();
  const { off, language } = useArcadeVoice();
  const dimmed = off(game);
  const body = (
    <>
      {head}
      <span className={a.line}>
        {dimmed ? t("arcadePage.noVoice", { language }) : line}
      </span>
      <span className={a.foot}>
        {dimmed ? null : best}
        {!dimmed && (
          <span className={a.play}>
            {t("arcadePage.play")}
            <ChevronIcon className={a.chevron} />
          </span>
        )}
      </span>
      <span className={a.meta}>
        <CardSettings game={game} />
        {isSpoken(game) && (
          <HeadphonesIcon
            label={t("arcadePage.needsSound")}
            className={a.spoken}
          />
        )}
      </span>
    </>
  );

  return dimmed ? (
    <div className={`${a.card} ${a.off}`} aria-disabled="true">
      {body}
    </div>
  ) : (
    <Link href={gameHref(game)} className={a.card}>
      {body}
    </Link>
  );
}
