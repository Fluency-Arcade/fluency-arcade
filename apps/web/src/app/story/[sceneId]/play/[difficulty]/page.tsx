import { STORY_DIFFICULTIES } from "@fluency-arcade/core/config/game";
import { nextScene } from "@fluency-arcade/core/features/story/sceneList";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { InScreen } from "@/components/InScreen";
import { DuelSkeleton } from "@/features/duel/DuelSkeleton";
import { loadScene } from "@/features/story/server/data/story";
import { StoryGameScreen } from "@/features/story/StoryGameScreen";
import { getShellTranslations } from "@/i18n/shellTranslations";

import styles from "@/features/duel/game.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getShellTranslations();

  return { title: t("story.pageTitle"), robots: { index: false } };
}

/** A scene's game (#594): the static shell is the duel's frame; the scene and the pack's words stream in (ADR 0018). */
export default function StoryPlayPage({
  params,
}: PageProps<"/story/[sceneId]/play/[difficulty]">) {
  return (
    <Suspense fallback={<Fallback />}>
      <InScreen>
        <GameOf params={params} />
      </InScreen>
    </Suspense>
  );
}

async function Fallback() {
  const t = await getShellTranslations();

  return (
    <div className={styles.page}>
      <DuelSkeleton t={t} plate={t("story.title")} />
    </div>
  );
}

/** The scene at the difficulty in the URL; NEXT SCENE is the one after it not yet cleared, counting this one cleared. */
async function GameOf({
  params,
}: Pick<PageProps<"/story/[sceneId]/play/[difficulty]">, "params">) {
  const { sceneId, difficulty } = await params;
  const level = STORY_DIFFICULTIES.find((d) => d === difficulty);

  if (!level) {
    notFound();
  }

  const { scenes, scene, progress } = await loadScene(sceneId);
  const next =
    progress && nextScene(scenes, { ...progress, [scene.id]: level }, scene.id);

  return (
    <StoryGameScreen
      scene={scene}
      difficulty={level}
      nextSceneId={next ? next.id : null}
    />
  );
}
