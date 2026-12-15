import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { ScreenProvider } from "@/components/ScreenAccount";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { siteCopy } from "@/config/site";
import { ArcadeCards } from "@/features/arcade/ArcadeCards";
import { AreaScreen } from "@/features/hub/AreaScreen";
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
          <ArcadeCards />
        </AreaFallback>
      }
    >
      <Area />
    </Suspense>
  );
}

/** The ARCADE page (#823): every game as an equal card. Guests play too; only an account has bests. */
async function Area() {
  const screen = await loadScreen();

  return (
    <ScreenProvider {...screen}>
      <AreaScreen screen="arcade">
        <ArcadeCards bests={screen.account.bests} />
      </AreaScreen>
    </ScreenProvider>
  );
}
