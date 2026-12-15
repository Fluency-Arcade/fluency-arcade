import { isMinigameId } from "@fluency-arcade/core/game/modeName";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { ScreenProvider } from "@/components/ScreenAccount";
import { SoloScreen } from "@/features/arcade/SoloScreen";
import { DuelSkeleton } from "@/features/duel/DuelSkeleton";
import { loadChosenMissedLists } from "@/features/study/server/data/missed";
import { loadScreen } from "@/server/data/screen";

import styles from "@/features/duel/game.module.css";

/** A game's run, like Wordbies': not indexed; the ARCADE page is. */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return { title: t("nav.arcadeTitle"), robots: { index: false } };
}

/**
 * The game runner (#823): `?game=` names the game, opened at its ready
 * screen from its ARCADE card or by a practice link. The shell is static;
 * the game streams in once the chosen pack and the account are read (ADR
 * 0011). `/play` with no game goes to the ARCADE page (`next.config.ts`).
 */
export default function PlayPage({ searchParams }: PageProps<"/play">) {
  return (
    <Suspense fallback={<Fallback />}>
      <Game searchParams={searchParams} />
    </Suspense>
  );
}

/** The static shell's skeleton of a game's frame. */
async function Fallback() {
  const t = await getTranslations();

  return (
    <div className={styles.page}>
      <DuelSkeleton t={t} plate={t("nav.arcade")} arcade />
    </div>
  );
}

/**
 * The game, the account's missed items read alongside the account so they
 * arrive together: a practice duel from the Wordbook deals the missed
 * items from its first START. A game this app doesn't have goes to the
 * ARCADE page.
 */
async function Game({
  searchParams,
}: Pick<PageProps<"/play">, "searchParams">) {
  const { game } = await searchParams;

  if (typeof game !== "string" || !isMinigameId(game)) {
    redirect("/arcade");
  }

  const [screen, missed] = await Promise.all([
    loadScreen(),
    loadChosenMissedLists(),
  ]);

  return (
    <ScreenProvider {...screen}>
      <SoloScreen game={game} missed={missed} />
    </ScreenProvider>
  );
}
