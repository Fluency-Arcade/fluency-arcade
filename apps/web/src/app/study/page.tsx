import { sceneWordIds } from "@fluency-arcade/core/features/story/scenes";
import {
  missedOfParams,
  studyMissedHref,
} from "@fluency-arcade/core/features/study/missedLink";
import {
  deckWords,
  sentenceCounts,
} from "@fluency-arcade/core/features/study/studyExercises";
import { missedStudyIds } from "@fluency-arcade/core/features/study/studySets";
import { modeName } from "@fluency-arcade/core/game/modeName";
import { loadPack, loadScenes } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { InScreen } from "@/components/InScreen";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { shownPackId } from "@/features/language/packCookie";
import { readChosenPack } from "@/features/language/server/chosenPack";
import { loadStudyShelf } from "@/features/study/server/data/studyShelf";
import { ShelfSkeleton } from "@/features/study/ShelfSkeleton";
import type { LinkedSet } from "@/features/study/studyDealing";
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
  const [shelf, linked] = await Promise.all([
    readShelf(packId),
    linkedSet(packId, params),
  ]);

  // `?deck=due`, from the Wordbook's PRACTISE N DUE (#786): DUE's exercise list opens.
  return (
    <StudyScreen
      shelf={shelf}
      linked={linked}
      dueOpen={params.deck === "due"}
    />
  );
}

/**
 * The deck a link asks for: a game over's STUDY MISSED (`?missed=&from=`,
 * #925), the missed words the pack has, or a story mode scene's STUDY step
 * (`?scene=`), the pack's scene if it has that one. Null for neither, or
 * nothing to deal.
 */
async function linkedSet(
  packId: string,
  params: Awaited<PageProps<"/study">["searchParams"]>,
): Promise<LinkedSet | null> {
  const missed = missedOfParams(params);

  if (missed) {
    const [pack, t] = await Promise.all([loadPack(packId), getTranslations()]);
    const itemIds = missedStudyIds(pack, missed.itemIds);
    const game =
      missed.from === "daily"
        ? t("study.missedInDaily")
        : modeName(t, missed.from);

    return itemIds.length > 0
      ? {
          set: "missed",
          itemIds,
          name: t("study.missedIn", { game }),
          words: wordsOf(pack, itemIds),
          href: studyMissedHref(itemIds, missed.from),
        }
      : null;
  }

  const [scenes, pack] = await Promise.all([
    loadScenes(packId),
    loadPack(packId),
  ]);
  const scene = scenes.find((s) => s.id === params.scene);

  return scene
    ? {
        set: "scene",
        id: scene.id,
        name: scene.name,
        words: wordsOf(pack, sceneWordIds(scene)),
        href: `/study?scene=${scene.id}`,
      }
    : null;
}

/** A linked deck's counts: it deals all its words, as every exercise. */
const wordsOf = (pack: LanguagePack, itemIds: readonly string[]) =>
  deckWords(itemIds.length, sentenceCounts(pack, itemIds), Infinity);

async function readShelf(packId: string) {
  try {
    return await loadStudyShelf(packId);
  } catch (error) {
    // The decks show without counts, STUDY still deals; the cause goes to the server log.
    console.error(error);

    return null;
  }
}
