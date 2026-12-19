"use client";

import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";
import type { UnlockScene } from "@fluency-arcade/core/features/arcade/arcadeUnlocks";
import { gameHref } from "@fluency-arcade/core/game/gamePaths";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { ChevronIcon } from "../../components/icons/ChevronIcon";
import { Bar } from "../../components/Skeleton";
import { LockIcon } from "../story/StoryGlyphs";
import { CardSettings } from "./CardSettings";
import { LockedCard } from "./LockedCard";
import { useArcadeVoice } from "./useArcadeVoice";

import a from "./arcade.module.css";

/**
 * One game's card on the ARCADE page (round 64, `Ar64BDesk`): `head` (its
 * number key, art and name), its line, the account's `best`, PLAY and what
 * its settings are. A spoken game with no voice for the language on this
 * device is dimmed, says so, and opens nothing (`Ar64BNoVoiceDesk`). A
 * locked game (#793) is dimmed with the lock in its BEST's place, and
 * what unlocks it covers its line.
 */
export function ArcadeCard({
  game,
  head,
  line,
  cover,
  best,
  lock,
  skeleton = false,
}: {
  game: ArcadeGame;
  head: ReactNode;
  line: string;
  /** Shown over its line, which keeps its place unseen: what unlocks a locked game, or a block in the page's fallback. */
  cover?: ReactNode;
  /** The account's BEST plate; empty for a guest and a block in the page's fallback. */
  best: ReactNode;
  /** The scene that unlocks it; undefined once it is open, and in the page's fallback. */
  lock?: UnlockScene;
  /** In the page's fallback: PLAY's place is a block, as the card may turn out locked. */
  skeleton?: boolean;
}) {
  const t = useTranslations();
  const { off, language } = useArcadeVoice();
  const dimmed = lock === undefined && off(game);
  const body = (
    <>
      {head}
      <span className={a.line}>
        {cover === undefined ? (
          <span>{dimmed ? t("arcadePage.noVoice", { language }) : line}</span>
        ) : (
          <>
            <span className={a.covered}>{line}</span>
            <span>{cover}</span>
          </>
        )}
      </span>
      <span className={a.foot}>
        {lock !== undefined && (
          <span className={`${a.best} ${a.lock}`}>
            <LockIcon />
          </span>
        )}
        {lock === undefined && !dimmed && (
          <>
            {best}
            <span className={a.play}>
              {skeleton ? (
                <Bar width={5} dim />
              ) : (
                <>
                  {t("arcadePage.play")}
                  <ChevronIcon className={a.chevron} />
                </>
              )}
            </span>
          </>
        )}
      </span>
      <CardSettings game={game} />
    </>
  );

  if (lock !== undefined) {
    return <LockedCard scene={lock}>{body}</LockedCard>;
  }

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
