import {
  type Breakdown,
  breakdownsOf,
} from "@fluency-arcade/core/features/progress-page/breakdown";
import {
  type OfferedRows,
  offeredRows,
} from "@fluency-arcade/core/features/progress-page/offeredRows";
import {
  readBy,
  readWindow,
} from "@fluency-arcade/core/features/progress-page/progressParams";
import type { ProgressWindow } from "@fluency-arcade/core/features/progress-page/progressSeries";
import { getPackShell, loadPack } from "@fluency-arcade/core/packs/index";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import type { Metadata } from "next";
import { Suspense } from "react";

import { InScreen } from "@/components/InScreen";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { shownPackId } from "@/features/language/packCookie";
import { readChosenPack } from "@/features/language/server/chosenPack";
import { BreakdownTable } from "@/features/progress-page/BreakdownTable";
import { ProgressScreen } from "@/features/progress-page/ProgressScreen";
import {
  BreakdownSkeleton,
  ProgressSkeleton,
} from "@/features/progress-page/ProgressSkeleton";
import { ProgressView } from "@/features/progress-page/ProgressView";
import {
  loadBreakdown,
  loadProgress,
} from "@/features/progress-page/server/data/progressPage";
import { PageFailed } from "@/features/wordbook/PageFailed";
import { getShellTranslations } from "@/i18n/shellTranslations";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getShellTranslations();

  return {
    title: t("progressPage.pageTitle"),
    // Account-only: kept out of search, but crawlable so the noindex is read.
    robots: { index: false },
  };
}

/**
 * The Progress page (#596): the shell is static, its top bar over the
 * page's skeleton; the top bar streams in once the chosen pack and the
 * account are read (ADR 0018), the window and breakdown the URL names with
 * it, and the charts and the breakdown table behind them, each in its own
 * hole, so the router caches and prefetches each by URL.
 */
export default function ProgressPage({
  searchParams,
}: PageProps<"/wordbook/progress">) {
  return (
    <Suspense
      fallback={
        <AreaFallback screen="progress">
          <ProgressSkeleton shell />
        </AreaFallback>
      }
    >
      <InScreen>
        <ProgressScreen>
          <Page searchParams={searchParams} />
        </ProgressScreen>
      </InScreen>
    </Suspense>
  );
}

async function Page({
  searchParams,
}: Pick<PageProps<"/wordbook/progress">, "searchParams">) {
  const params = await searchParams;
  const window = readWindow(params);
  // Before a language is chosen the page, like the Wordbook, shows the default pack.
  const packId = shownPackId(await readChosenPack());
  const pack = getPackShell(packId);
  // TOPIC's and GRAMMAR's rows, and each link only where the pack offers them.
  const offered = offeredRows(await loadPack(packId));
  const by = readBy(
    params,
    breakdownsOf({
      topics: offered.topics,
      grammar: offered.grammar.map((g) => g.id),
    }),
  );
  const language = pack.meta.target.name;

  return (
    <>
      {/* A new window shows its skeleton at once, not the last window's charts. */}
      <Suspense
        key={window}
        fallback={
          <ProgressSkeleton
            language={language}
            pack={pack}
            window={window}
            by={by}
          />
        }
      >
        <Charts
          packId={packId}
          pack={pack}
          language={language}
          window={window}
          by={by}
        />
      </Suspense>
      {/* A new breakdown or window shows the table's skeleton; the charts stay. */}
      <Suspense
        key={`${window}:${by}`}
        fallback={
          <BreakdownSkeleton
            window={window}
            by={by}
            pack={pack}
            offered={offered}
          />
        }
      >
        <Table
          packId={packId}
          pack={pack}
          offered={offered}
          window={window}
          by={by}
        />
      </Suspense>
    </>
  );
}

async function Charts({
  packId,
  pack,
  language,
  window,
  by,
}: {
  packId: string;
  pack: PackShell;
  language: string;
  window: ProgressWindow;
  by: Breakdown;
}) {
  const progress = await orFailed(loadProgress(packId, window));

  if (progress === "failed") {
    return <PageFailed />;
  }

  // Null for a guest, who is asked to sign in instead.
  return (
    progress && (
      <ProgressView
        language={language}
        pack={pack}
        window={window}
        by={by}
        progress={progress}
      />
    )
  );
}

async function Table({
  packId,
  pack,
  offered,
  window,
  by,
}: {
  packId: string;
  pack: PackShell;
  offered: OfferedRows;
  window: ProgressWindow;
  by: Breakdown;
}) {
  const rows = await orFailed(loadBreakdown(packId, window, by));

  if (rows === "failed") {
    return <PageFailed />;
  }

  // Null for a guest, who is asked to sign in instead.
  return (
    rows && (
      <BreakdownTable
        window={window}
        by={by}
        pack={pack}
        offered={offered}
        rows={rows}
      />
    )
  );
}

/** A page read, or "failed" when it throws: the part shows the load-failed line and RETRY, and the cause goes to the server log. */
async function orFailed<T>(read: Promise<T>) {
  try {
    return await read;
  } catch (error) {
    console.error(error);

    return "failed" as const;
  }
}
