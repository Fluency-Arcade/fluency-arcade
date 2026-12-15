"use client";

import { wordbiesBest } from "@fluency-arcade/core/features/wordbies/wordbies";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { useRouter } from "next/navigation";
import { use } from "react";

import { useSoloSettings } from "@/features/single-player/soloSettings";
import { useWordsFrom } from "@/features/single-player/wordsFrom";
import { useViewportHeight, viewportVars } from "@/lib/useViewportHeight";

import { packVars } from "../../components/packVars";
import { useScreenAccount } from "../../components/ScreenAccount";
import { PortalRoot } from "../../components/ui/PortalRoot";
import { useChosenPack } from "../language/ChosenPack";
import { Wordbies } from "./Wordbies";

import styles from "../duel/game.module.css";

/**
 * `/wordbies`: a Wordbies run in the chosen pack, at the Single player
 * area's remembered difficulty, Word Strike's direction and, for an
 * account, WORDS FROM (#785). It suspends
 * until the pack's words arrive, inside the page's Suspense, whose fallback
 * is the run's skeleton.
 */
export function WordbiesScreen() {
  const router = useRouter();
  const shell = useChosenPack();
  const pack = use(loadPack(shell.meta.id));
  const { difficulty, direction } = useSoloSettings();
  const visible = useViewportHeight();
  const { user, bests } = useScreenAccount();
  const wordsFrom = useWordsFrom(shell.meta.id, pack, user != null);
  const mix = wordsFrom?.mix;

  return (
    <PortalRoot
      className={styles.page}
      style={{ ...packVars(shell), ...viewportVars(visible) }}
    >
      <Wordbies
        pack={pack}
        difficulty={difficulty}
        direction={direction}
        // Wordbook words at the difficulty's tiers only, as its new words are.
        mix={mix && { ...mix, capBookTier: true }}
        // An account with no run yet has a best of 0, as in a duel.
        best={bests && wordbiesBest(bests)}
        onMenu={() => router.push("/single-player")}
      />
    </PortalRoot>
  );
}
