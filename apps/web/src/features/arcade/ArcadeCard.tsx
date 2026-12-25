"use client";

import {
  type ArcadeGame,
  isSpoken,
} from "@fluency-arcade/core/features/arcade/arcadeGames";
import { gameHref } from "@fluency-arcade/core/game/gamePaths";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { HeadphonesIcon } from "../../components/icons/HeadphonesIcon";
import { CardSettings } from "./CardSettings";
import { useArcadeVoice } from "./useArcadeVoice";

import styles from "../duel/game.module.css";
import a from "./arcade.module.css";

/**
 * One game's tile on the ARCADE page (round 76, D1): `head` (its number
 * key, picture and name), then its difficulty and the account's `best`,
 * with a spoken game's headphones as a badge on its corner (#1036). Its
 * line is for screen readers only. A spoken game with no voice for the
 * language on this device is dimmed, says so to a screen reader in its
 * line's place, shows no BEST and opens nothing.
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
      <span className={styles.srOnly}>
        {dimmed ? t("arcadePage.noVoice", { language }) : line}
      </span>
      <CardSettings game={game} />
      {dimmed ? <span className={a.best} /> : best}
      {isSpoken(game) && (
        <HeadphonesIcon
          label={t("arcadePage.needsSound")}
          className={a.spoken}
        />
      )}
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
