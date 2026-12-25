import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { CourseScreen } from "@/components/CourseScreen";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { Skeleton } from "@/components/Skeleton";
import { AreaScreen } from "@/features/hub/AreaScreen";
import { shownPackId } from "@/features/language/packCookie";
import { loadTopicCounts } from "@/features/lessons/server/data/lessons";
import { TopicsScreen } from "@/features/lessons/TopicsScreen";
import { loadScreen } from "@/server/data/screen";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  // What it shows is the browser's own progress: kept out of search, as the study hub is.
  return { title: t("lessons.pageTitle"), robots: { index: false } };
}

/**
 * The topics screen of word lessons (#1299), the study hub's LESSONS card:
 * a tile per topic under the shared top bar, open to guests. The shell is
 * static, the ten topics' tiles with their squares' room empty; the tiles
 * stream in once the chosen pack is read, and their squares fill in from
 * the browser's done lessons.
 */
export default function LessonsPage() {
  return (
    <Suspense fallback={<Fallback />}>
      <Topics />
    </Suspense>
  );
}

/** The static shell's skeleton. */
async function Fallback() {
  const t = await getTranslations();

  return (
    <AreaFallback screen="lessons">
      <Skeleton status={t("nav.loading")}>
        <TopicsScreen topics={null} />
      </Skeleton>
    </AreaFallback>
  );
}

async function Topics() {
  const screen = await loadScreen();

  return (
    <CourseScreen screen={screen}>
      <AreaScreen screen="lessons">
        <TopicsScreen
          topics={await loadTopicCounts(shownPackId(screen.packId))}
        />
      </AreaScreen>
    </CourseScreen>
  );
}
