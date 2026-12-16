import { sceneWordIds } from "@fluency-arcade/core/features/story/scenes";
import { loadScenes } from "@fluency-arcade/core/packs/index";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { InScreen } from "@/components/InScreen";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { shownPackId } from "@/features/language/packCookie";
import { readChosenPack } from "@/features/language/server/chosenPack";
import { loadStudyShelf } from "@/features/study/server/data/studyShelf";
import { ShelfSkeleton } from "@/features/study/ShelfSkeleton";
import type { StudyScene } from "@/features/study/studyDealing";
import { StudyScreen } from "@/features/study/StudyScreen";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    title: t("study.pageTitle"),
    // Account-only: kept out of search, but crawlable so the noindex is read.
    robots: { index: false },
  };
}

/**
 * Study mode (#764): the shell is static, the top bar over the deck shelf's
 * skeleton; the screen streams in once the chosen pack, the account and
 * its decks are read (ADR 0018).
 */
export default function StudyPage({ searchParams }: PageProps<"/study">) {
  return (
    <Suspense
      fallback={
        <AreaFallback screen="study">
          <ShelfSkeleton />
        </AreaFallback>
      }
    >
      <InScreen>
        <Shelf searchParams={searchParams} />
      </InScreen>
    </Suspense>
  );
}

async function Shelf({
  searchParams,
}: Pick<PageProps<"/study">, "searchParams">) {
  // Before a language is chosen study mode, like the top bar, shows the default pack.
  const packId = shownPackId(await readChosenPack());
  const params = await searchParams;
  const [shelf, scene] = await Promise.all([
    readShelf(packId),
    studyScene(packId, params.scene),
  ]);

  // `?deck=due`, from the Wordbook's PRACTISE N DUE (#786): DUE's exercise list opens.
  return (
    <StudyScreen shelf={shelf} scene={scene} dueOpen={params.deck === "due"} />
  );
}

/** A story mode scene's STUDY step (`?scene=`): the pack's scene, if it has that one. */
async function studyScene(
  packId: string,
  sceneId: string | string[] | undefined,
): Promise<StudyScene | null> {
  const scene = (await loadScenes(packId)).find((s) => s.id === sceneId);

  return scene
    ? { id: scene.id, name: scene.name, words: sceneWordIds(scene).length }
    : null;
}

async function readShelf(packId: string) {
  try {
    return await loadStudyShelf(packId);
  } catch (error) {
    // The decks show without counts, STUDY still deals; the cause goes to the server log.
    console.error(error);

    return null;
  }
}
