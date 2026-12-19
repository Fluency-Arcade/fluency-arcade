"use client";

import { ARCADE_GAMES } from "@fluency-arcade/core/features/arcade/arcadeGames";
import type { ArcadeLocks } from "@fluency-arcade/core/features/arcade/arcadeUnlocks";
import { gameHref } from "@fluency-arcade/core/game/gamePaths";
import { useRouter } from "next/navigation";
import { type ComponentProps, useEffect, useEffectEvent } from "react";

import { keyOwnedElsewhere, numberKey } from "@/lib/keys";

import { ArrowNav } from "../../components/ArrowNav";
import { useMenuScreen } from "../../components/MenuScreen";
import { useArcadeVoice } from "./useArcadeVoice";

/**
 * The ARCADE page's list of cards once the pack and the account are read:
 * the arrow keys move between them, Enter opens one, and 1 to 4 do what
 * tapping the card with that number does. A card dimmed for want of a
 * voice opens nothing; a locked one (`locks`, #793) opens its scene, or
 * sign-in for a guest. The page's fallback is a plain `ArrowNav`.
 */
export function ArcadeNav({
  locks,
  ...props
}: ComponentProps<"nav"> & { locks: ArcadeLocks }) {
  const router = useRouter();
  const { off } = useArcadeVoice();
  const { account, openSignIn } = useMenuScreen();
  const openFromEffect = useEffectEvent((n: number) => {
    const game = ARCADE_GAMES[n - 1];
    const scene = locks[game];

    if (scene === undefined) {
      if (!off(game)) {
        router.push(gameHref(game));
      }
    } else if (account.user) {
      router.push(`/story/${scene}`);
    } else {
      openSignIn();
    }
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = numberKey(e, ARCADE_GAMES.length);

      if (n === undefined || keyOwnedElsewhere(e)) {
        return;
      }

      e.preventDefault();
      openFromEffect(n);
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return <ArrowNav {...props} />;
}
