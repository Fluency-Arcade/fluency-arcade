import {
  findItem,
  getPackShell,
  loadPack,
} from "@fluency-arcade/core/packs/index";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { InScreen } from "@/components/InScreen";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { shownPackId } from "@/features/language/packCookie";
import { readChosenPack } from "@/features/language/server/chosenPack";
import { PageFailed } from "@/features/wordbook/PageFailed";
import { loadWordStats } from "@/features/wordbook/server/data/wordStatsPage";
import { WordStatsCard } from "@/features/wordbook/WordStatsCard";
import { readItemId, readRange } from "@/features/wordbook/wordStatsPageUrl";
import { WordStatsScreen } from "@/features/wordbook/WordStatsScreen";
import { WordStatsSkeleton } from "@/features/wordbook/WordStatsSkeleton";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    title: t("wordStats.pageTitle"),
    // Account-only: kept out of search, but crawlable so the noindex is read.
    robots: { index: false },
  };
}

/**
 * A word stats page (#647): the shell is static, its top bar over the
 * page's skeleton; the top bar streams in once the chosen pack and the
 * account are read (ADR 0018), and the item's round log behind it, read
 * once and cut to the range and games the URL names, so the router caches
 * and prefetches each by URL.
 */
export default function WordStatsPage({
  params,
  searchParams,
}: PageProps<"/wordbook/words/[itemId]">) {
  return (
    <Suspense
      fallback={
        <AreaFallback screen="wordStats">
          <WordStatsSkeleton shell />
        </AreaFallback>
      }
    >
      <InScreen>
        <WordStatsScreen>
          <Page params={params} searchParams={searchParams} />
        </WordStatsScreen>
      </InScreen>
    </Suspense>
  );
}

async function Page({
  params,
  searchParams,
}: Pick<PageProps<"/wordbook/words/[itemId]">, "params" | "searchParams">) {
  const itemId = readItemId((await params).itemId);

  if (itemId === null) {
    notFound();
  }

  const query = await searchParams;
  // Before a language is chosen the page, like the Wordbook, shows the default pack.
  const packId = shownPackId(await readChosenPack());

  const stats = await orFailed(loadWordStats(packId, itemId));

  if (stats === "failed") {
    return <PageFailed />;
  }

  if (stats === "unknown") {
    notFound();
  }

  // Null for a guest, who is asked to sign in instead.
  if (!stats) {
    return null;
  }

  const item = findItem(await loadPack(packId), itemId);

  if (!item) {
    notFound();
  }

  return (
    <WordStatsCard
      pack={getPackShell(packId)}
      item={item}
      stats={stats}
      range={readRange(query)}
      games={query.games}
    />
  );
}

/** The page's read, or "failed" when it throws: the page shows the load-failed line and RETRY, and the cause goes to the server log. */
async function orFailed<T>(read: Promise<T>) {
  try {
    return await read;
  } catch (error) {
    console.error(error);

    return "failed" as const;
  }
}
