import { DEFAULT_INTERFACE_LANG } from "@fluency-arcade/core/i18n/interfaceLangs";
import type { Metadata } from "next";
import { Suspense } from "react";

import { CourseScreen } from "@/components/CourseScreen";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { Skeleton } from "@/components/Skeleton";
import { siteCopy } from "@/config/site";
import { ArcadeCards } from "@/features/arcade/ArcadeCards";
import { AreaScreen } from "@/features/hub/AreaScreen";
import { getShellTranslations } from "@/i18n/shellTranslations";
import { indexedMetadata } from "@/lib/seo";
import { loadScreen } from "@/server/data/screen";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getShellTranslations();

  return indexedMetadata(await siteCopy(), "/arcade", t("nav.arcadeTitle"));
}

/** The shell is static; the cards stream in with the account's best scores once the pack and the account are read (ADR 0011). */
export default function ArcadePage() {
  return (
    <Suspense
      fallback={
        <AreaFallback screen="arcade">
          <ArcadeSkeleton />
        </AreaFallback>
      }
    >
      <Area />
    </Suspense>
  );
}

/** The cards as they paint before the account is read: inert, with no BEST (docs/standards/loading-states.md section 3). */
async function ArcadeSkeleton() {
  const t = await getShellTranslations();

  return (
    <Skeleton status={t("nav.loading")}>
      <ArcadeCards locale={DEFAULT_INTERFACE_LANG} />
    </Skeleton>
  );
}

/** The ARCADE page (#823): every game as an equal card. Guests play too; only an account has bests. */
async function Area() {
  const screen = await loadScreen();

  return (
    <CourseScreen screen={screen}>
      <AreaScreen screen="arcade">
        <ArcadeCards bests={(await screen.account.stats)?.bests ?? null} />
      </AreaScreen>
    </CourseScreen>
  );
}
