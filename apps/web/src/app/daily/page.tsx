import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { ScreenProvider } from "@/components/ScreenAccount";
import { DailyLearn } from "@/features/daily/DailyLearn";
import { DailyLearnSkeleton } from "@/features/daily/DailyLearnSkeleton";
import { DailyScreen } from "@/features/daily/DailyScreen";
import { loadDailyStatus } from "@/features/daily/server/data/daily";
import { shownPackId } from "@/features/language/packCookie";
import { loadDailySet } from "@/features/language/server/chosenPack";
import { loadScreen } from "@/server/data/screen";

/** Accounts only, so it is not indexed. */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    title: t("daily.title"),
    robots: { index: false },
  };
}

/**
 * The shell is static; the screen streams in once the chosen pack and the
 * account are read (ADR 0011): the learn screen, or with `?quiz=1` (its
 * START QUIZ) the Daily duel.
 */
export default function DailyPage({ searchParams }: PageProps<"/daily">) {
  return (
    <Suspense fallback={<Fallback />}>
      <Daily searchParams={searchParams} />
    </Suspense>
  );
}

/** The static shell's skeleton: the learn screen, where the DAILY card lands. */
async function Fallback() {
  const t = await getTranslations();

  return <DailyLearnSkeleton t={t} />;
}

/**
 * Only an account that hasn't completed today's challenge comes in; a guest,
 * a finished account, or a pack with no set today goes back to the hub. The
 * gate is for arriving: when the run's own recording re-renders the page in
 * its server action's response, the finished run stays on its game over.
 */
async function Daily({
  searchParams,
}: Pick<PageProps<"/daily">, "searchParams">) {
  const screen = await loadScreen();
  const { user } = screen.account;

  if (!user) {
    redirect("/");
  }

  const packId = shownPackId(screen.packId);
  const [status, { quiz }] = await Promise.all([
    loadDailyStatus(user.id, packId),
    searchParams,
  ]);
  const items = await loadDailySet(packId, status.day);

  // Next sends this header with a server action, whose response re-renders the page.
  const arriving = !(await headers()).has("next-action");

  if ((arriving && status.doneToday) || items.length === 0) {
    redirect("/");
  }

  return (
    <ScreenProvider {...screen}>
      {quiz === "1" ? (
        <DailyScreen day={status.day} />
      ) : (
        <DailyLearn items={items} day={status.day} streak={status.streak} />
      )}
    </ScreenProvider>
  );
}
