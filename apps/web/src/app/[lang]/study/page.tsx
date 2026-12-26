import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { InScreen } from "@/components/InScreen";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { AreaScreen } from "@/features/hub/AreaScreen";
import { StudyHubCards } from "@/features/study/StudyHubCards";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    title: t("study.pageTitle"),
    // Its two places are account-only: kept out of search, but crawlable so the noindex is read.
    robots: { index: false },
  };
}

/**
 * The study hub (#1220), the hub's STUDY card: LESSONS, PRACTISE, WORDBOOK and GALLERY under the
 * shared top bar. It reads no study data, so the fallback is the same cards;
 * only the top bar's corner and the course's language stream in.
 */
export default function StudyHubPage() {
  return (
    <Suspense
      fallback={
        <AreaFallback screen="studyHub">
          <StudyHubCards />
        </AreaFallback>
      }
    >
      <InScreen>
        <AreaScreen screen="studyHub">
          <StudyHubCards />
        </AreaScreen>
      </InScreen>
    </Suspense>
  );
}
