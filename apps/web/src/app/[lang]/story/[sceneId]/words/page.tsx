import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { InScreen } from "@/components/InScreen";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { loadSceneWords } from "@/features/story/server/data/sceneWords";
import { loadScene } from "@/features/story/server/data/story";
import { WordsScreen } from "@/features/story/WordsScreen";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return { title: t("story.pageTitle"), robots: { index: false } };
}

/** WORDS (#594): the static shell is the top bar; the scene's words stream in (ADR 0018). */
export default function WordsPage({
  params,
}: PageProps<"/[lang]/story/[sceneId]/words">) {
  return (
    <Suspense fallback={<AreaFallback screen="story" scene />}>
      <InScreen>
        <WordsOf params={params} />
      </InScreen>
    </Suspense>
  );
}

async function WordsOf({
  params,
}: Pick<PageProps<"/[lang]/story/[sceneId]/words">, "params">) {
  const { packId, scene } = await loadScene((await params).sceneId);

  return (
    <WordsScreen
      packId={packId}
      scene={scene}
      words={await loadSceneWords(packId, scene)}
    />
  );
}
