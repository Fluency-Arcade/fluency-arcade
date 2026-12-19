import { WORDBIES_ID } from "@fluency-arcade/core/config/game";
import { ARCADE_GAMES } from "@fluency-arcade/core/features/arcade/arcadeGames";
import {
  arcadeLocks,
  isLocked,
} from "@fluency-arcade/core/features/arcade/arcadeUnlocks";
import {
  GAME_SLUGS,
  type GameId,
  gameOfSlug,
} from "@fluency-arcade/core/game/gamePaths";
import { modeName } from "@fluency-arcade/core/game/modeName";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { ScreenProvider } from "@/components/ScreenAccount";
import { SoloScreen } from "@/features/arcade/SoloScreen";
import { DuelSkeleton } from "@/features/duel/DuelSkeleton";
import { loadStory } from "@/features/story/server/data/story";
import { loadChosenMissedLists } from "@/features/study/server/data/missed";
import { WordbiesScreen } from "@/features/wordbies/WordbiesScreen";
import { WordbiesSkeleton } from "@/features/wordbies/WordbiesSkeleton";
import { loadScreen } from "@/server/data/screen";

import styles from "@/features/duel/game.module.css";

type Params = PageProps<"/arcade/[game]">["params"];

/** One page per game, its shell built at build time; any other slug is a 404 (`gameFor`). */
export function generateStaticParams() {
  return Object.values(GAME_SLUGS).map((game) => ({ game }));
}

/** The game this page's slug names; a 404 for none. */
async function gameFor(params: Params): Promise<GameId> {
  const game = gameOfSlug((await params).game);

  if (!game) {
    notFound();
  }

  return game;
}

/** A game's run, titled by its name; like the daily duel, not indexed: the ARCADE page is. */
export async function generateMetadata({
  params,
}: PageProps<"/arcade/[game]">): Promise<Metadata> {
  const [t, game] = await Promise.all([getTranslations(), gameFor(params)]);

  return {
    title: modeName(t, game),
    robots: { index: false },
  };
}

/**
 * A game at `/arcade/<slug>` (#894), opened at its ready screen from its
 * ARCADE card or by a practice link. The slug is read in a Suspense hole,
 * so the route keeps a static shell (as `/learn/[language]` does); each
 * game's shell is its skeleton, and the run streams in once the chosen
 * pack and the account are read (ADR 0011). While a game's own shell is
 * rebuilt (a best saved expires it at once, `updateTag`), the route's
 * shell is served, which can't know the game: it shows a game's frame
 * with no plate, never a blank page (#903).
 */
export default function GamePage({ params }: PageProps<"/arcade/[game]">) {
  return (
    <Suspense fallback={<Fallback />}>
      <GameShell params={params} />
    </Suspense>
  );
}

async function GameShell({ params }: { params: Params }) {
  const game = await gameFor(params);

  return (
    <Suspense fallback={<Fallback game={game} />}>
      {game === WORDBIES_ID ? <WordbiesRun /> : <Game game={game} />}
    </Suspense>
  );
}

/**
 * The static shell's skeleton of the game's frame, as the loaded `Duel`
 * shows it: an arcade game's wide screen with no name plate (#821), a
 * practice game's with its own name on the plate (#903). With no `game`
 * (the route's shell) it is an arcade game's frame, as most games opened
 * from ARCADE are.
 */
async function Fallback({ game }: { game?: GameId }) {
  const t = await getTranslations();
  const arcade = game == null || ARCADE_GAMES.some((g) => g === game);

  return (
    <div className={styles.page}>
      {game === WORDBIES_ID ? (
        <WordbiesSkeleton t={t} />
      ) : (
        <DuelSkeleton
          t={t}
          plate={arcade ? undefined : modeName(t, game).toUpperCase()}
          arcade={arcade}
        />
      )}
    </div>
  );
}

/** A Wordbies run (#595): guests play too; only an account keeps its best and word history. */
async function WordbiesRun() {
  const screen = await loadScreen();

  return (
    <ScreenProvider {...screen}>
      <WordbiesScreen />
    </ScreenProvider>
  );
}

/**
 * A minigame, the account's missed items read alongside the account so they
 * arrive together: a practice duel from the Wordbook deals the missed
 * items from its first START. An ARCADE game still locked in the pack
 * (#793) goes back to the ARCADE page, which says what unlocks it.
 */
async function Game({ game }: { game: Exclude<GameId, typeof WORDBIES_ID> }) {
  const [screen, missed, story] = await Promise.all([
    loadScreen(),
    loadChosenMissedLists(),
    loadStory(),
  ]);

  if (isLocked(arcadeLocks(story.progress, screen.account.bests), game)) {
    redirect("/arcade");
  }

  return (
    <ScreenProvider {...screen}>
      <SoloScreen game={game} missed={missed} />
    </ScreenProvider>
  );
}
