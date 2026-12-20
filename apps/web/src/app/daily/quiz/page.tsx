import type { Metadata } from "next";
import { Suspense } from "react";

import { CourseScreen } from "@/components/CourseScreen";
import { DailyScreen } from "@/features/daily/DailyScreen";
import { DailySkeleton } from "@/features/daily/DailySkeleton";
import { dailyGate } from "@/features/daily/server/dailyGate";
import { getShellTranslations } from "@/i18n/shellTranslations";

import styles from "@/features/duel/game.module.css";

/** Accounts only, so it is not indexed. */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getShellTranslations();

  return {
    title: t("daily.title"),
    robots: { index: false },
  };
}

/**
 * The daily challenge's quiz, opened by the learn screen's START QUIZ. The
 * shell is static, its own skeleton; the duel streams in once the chosen
 * pack and the account are read (ADR 0011).
 */
export default function DailyQuizPage() {
  return (
    <Suspense fallback={<Fallback />}>
      <DailyQuiz />
    </Suspense>
  );
}

/** The static shell's skeleton: the quiz's frame. */
async function Fallback() {
  const t = await getShellTranslations();

  return (
    <div className={styles.page}>
      <DailySkeleton t={t} />
    </div>
  );
}

/** Past the gate (`dailyGate`): the Daily duel over today's set. */
async function DailyQuiz() {
  const { screen, status } = await dailyGate();

  return (
    <CourseScreen screen={screen}>
      <DailyScreen day={status.day} />
    </CourseScreen>
  );
}
