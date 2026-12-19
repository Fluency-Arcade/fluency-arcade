import { arcadeLocks } from "@fluency-arcade/core/features/arcade/arcadeUnlocks";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { ScreenProvider } from "@/components/ScreenAccount";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { Skeleton } from "@/components/Skeleton";
import { siteCopy } from "@/config/site";
import { ArcadeCards } from "@/features/arcade/ArcadeCards";
import { AreaScreen } from "@/features/hub/AreaScreen";
import { loadStory } from "@/features/story/server/data/story";
import { indexedMetadata } from "@/lib/seo";
import { loadScreen } from "@/server/data/screen";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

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

/** The cards as they paint before the account is read: inert, their lines and BESTs blocks, as locks change them (docs/standards.md section 3). */
async function ArcadeSkeleton() {
  const t = await getTranslations();

  return (
    <Skeleton status={t("nav.loading")}>
      <ArcadeCards />
    </Skeleton>
  );
}

/**
 * The ARCADE page (#823): every game as an equal card, those not unlocked
 * yet by the story locked (#793). Guests play too; only an account has
 * bests and cleared scenes.
 */
async function Area() {
  const [screen, story] = await Promise.all([loadScreen(), loadStory()]);
  const { bests } = screen.account;

  return (
    <ScreenProvider {...screen}>
      <AreaScreen screen="arcade">
        <ArcadeCards bests={bests} locks={arcadeLocks(story.progress, bests)} />
      </AreaScreen>
    </ScreenProvider>
  );
}
