import type { Metadata } from "next";
import { Suspense } from "react";

import { CourseScreen } from "@/components/CourseScreen";
import { DailyLearn } from "@/features/daily/DailyLearn";
import { DailyLearnSkeleton } from "@/features/daily/DailyLearnSkeleton";
import { dailyGate } from "@/features/daily/server/dailyGate";
import { getShellTranslations } from "@/i18n/shellTranslations";

/** Accounts only, so it is not indexed. */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getShellTranslations();

  return {
    title: t("daily.title"),
    robots: { index: false },
  };
}

/**
 * The daily challenge's learn screen, where the DAILY card lands; its START
 * QUIZ opens `/daily/quiz`. The shell is static; the screen streams in once
 * the chosen pack and the account are read (ADR 0011).
 */
export default function DailyPage() {
  return (
    <Suspense fallback={<Fallback />}>
      <Daily />
    </Suspense>
  );
}

/** The static shell's skeleton. */
async function Fallback() {
  const t = await getShellTranslations();

  return <DailyLearnSkeleton t={t} />;
}

/** Past the gate (`dailyGate`): today's items, to learn before the quiz. */
async function Daily() {
  const { screen, status, items } = await dailyGate();

  return (
    <CourseScreen screen={screen}>
      <DailyLearn items={items} day={status.day} streak={status.streak} />
    </CourseScreen>
  );
}
