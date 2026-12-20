import type { Metadata } from "next";
import { Suspense } from "react";

import { InScreen } from "@/components/InScreen";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { SceneScreen } from "@/features/story/SceneScreen";
import { loadScene } from "@/features/story/server/data/story";
import { getShellTranslations } from "@/i18n/shellTranslations";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getShellTranslations();

  return { title: t("story.pageTitle"), robots: { index: false } };
}

/**
 * A scene's page (#594): the shell is static, the top bar over an empty
 * frame; the scene streams in once the chosen pack, the account and its
 * cleared scenes are read, in the hole that reads the scene's id (ADR 0018).
 */
export default function ScenePage({ params }: PageProps<"/story/[sceneId]">) {
  return (
    <Suspense fallback={<AreaFallback screen="story" scene />}>
      <InScreen>
        <SceneOf params={params} />
      </InScreen>
    </Suspense>
  );
}

async function SceneOf({
  params,
}: Pick<PageProps<"/story/[sceneId]">, "params">) {
  const { packId, scene, progress } = await loadScene((await params).sceneId);

  return (
    <SceneScreen
      packId={packId}
      scene={scene}
      cleared={progress?.[scene.id] ?? null}
    />
  );
}
