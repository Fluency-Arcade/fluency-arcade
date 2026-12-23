import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { Brand } from "@/components/Brand";
import { LanguageStep } from "@/features/language/LanguageStep";
import { LanguageStepScreen } from "@/features/language/LanguageStepScreen";
import { readChosenPack } from "@/features/language/server/chosenPack";
import { LegalLinks } from "@/features/legal/LegalLinks";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    title: t("nav.languagePageTitle"),
    // The same screen `/` shows a first visit: only `/` is indexed.
    robots: { index: false },
  };
}

/**
 * The shell is static; the screen streams in once the chosen pack and the
 * player language are read (ADR 0011, ADR 0037). Outside the course's
 * interface language: the step is in the player language, so a player can
 * find their way back from any course. The shell holds the tiles' room
 * empty and its words unseen until the player language is known.
 */
export default function LanguagePage() {
  return (
    <Suspense
      fallback={
        <LanguageStep
          withBack
          shell
          courses={[]}
          brand={<Brand place="languageStep" />}
          legalLinks={<LegalLinks />}
        />
      }
    >
      <Step />
    </Suspense>
  );
}

async function Step() {
  return <LanguageStepScreen packId={await readChosenPack()} withBack />;
}
