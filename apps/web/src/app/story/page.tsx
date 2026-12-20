import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { InScreen } from "@/components/InScreen";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { loadStory } from "@/features/story/server/data/story";
import { StoryScreen } from "@/features/story/StoryScreen";
import { getShellTranslations } from "@/i18n/shellTranslations";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getShellTranslations();

  return { title: t("story.pageTitle"), robots: { index: false } };
}

/**
 * Story mode's scene list (#594): the shell is static, the top bar over an
 * empty frame; the list streams in once the chosen pack, the account and
 * its cleared scenes are read (ADR 0018).
 */
export default function StoryPage() {
  return (
    <Suspense fallback={<AreaFallback screen="story" />}>
      <InScreen>
        <Scenes />
      </InScreen>
    </Suspense>
  );
}

/** A pack without scenes has no story mode. */
async function Scenes() {
  const story = await loadStory();

  if (story.scenes.length === 0) {
    notFound();
  }

  return <StoryScreen story={story} />;
}
