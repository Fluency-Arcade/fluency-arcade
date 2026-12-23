import { DEFAULT_INTERFACE_LANG } from "@fluency-arcade/core/i18n/interfaceLangs";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { NotFoundScreen } from "@/components/NotFoundScreen";
import { InChosenPack } from "@/features/language/InChosenPack";
import { InterfaceText } from "@/i18n/InterfaceText";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: DEFAULT_INTERFACE_LANG });

  return { title: t("notFound.pageTitle") };
}

/** Any URL that isn't one of the game's pages, in the chosen pack's colours; in the default language, as error pages are in every course. */
export default function NotFound() {
  return (
    <InterfaceText lang={DEFAULT_INTERFACE_LANG}>
      <Suspense fallback={<NotFoundScreen />}>
        <InChosenPack>
          <NotFoundScreen />
        </InChosenPack>
      </Suspense>
    </InterfaceText>
  );
}
