import type { Metadata } from "next";
import { Suspense } from "react";

import { InScreen } from "@/components/InScreen";
import { ListenScreen } from "@/features/story/ListenScreen";
import { ListenSkeleton } from "@/features/story/ListenSkeleton";
import { loadBreakdownGrammar } from "@/features/story/server/data/breakdownGrammar";
import { loadScene } from "@/features/story/server/data/story";
import { getShellTranslations } from "@/i18n/shellTranslations";

import styles from "@/features/duel/game.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getShellTranslations();

  return { title: t("story.pageTitle"), robots: { index: false } };
}

/** LISTEN (#594): the static shell is LISTEN's frame; the scene streams in (ADR 0018). */
export default function ListenPage({
  params,
}: PageProps<"/story/[sceneId]/listen">) {
  return (
    <Suspense fallback={<Fallback />}>
      <InScreen>
        <SceneOf params={params} />
      </InScreen>
    </Suspense>
  );
}

async function Fallback() {
  const t = await getShellTranslations();

  return (
    <div className={styles.page}>
      <ListenSkeleton t={t} />
    </div>
  );
}

async function SceneOf({
  params,
}: Pick<PageProps<"/story/[sceneId]/listen">, "params">) {
  const { packId, scene } = await loadScene((await params).sceneId);
  const grammar = await loadBreakdownGrammar(packId, scene);

  return <ListenScreen scene={scene} grammar={grammar} />;
}
