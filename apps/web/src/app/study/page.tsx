import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { InScreen } from "@/components/InScreen";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { shownPackId } from "@/features/language/packCookie";
import { readChosenPack } from "@/features/language/server/chosenPack";
import { loadStudyShelf } from "@/features/study/server/data/studyShelf";
import { ShelfSkeleton } from "@/features/study/ShelfSkeleton";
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
export default function StudyPage() {
  return (
    <Suspense
      fallback={
        <AreaFallback screen="study">
          <ShelfSkeleton />
        </AreaFallback>
      }
    >
      <InScreen>
        <Shelf />
      </InScreen>
    </Suspense>
  );
}

async function Shelf() {
  // Before a language is chosen study mode, like the top bar, shows the default pack.
  const packId = shownPackId(await readChosenPack());

  return <StudyScreen shelf={await readShelf(packId)} />;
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
