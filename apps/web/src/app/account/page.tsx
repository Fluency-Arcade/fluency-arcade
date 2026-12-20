import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { CourseScreen } from "@/components/CourseScreen";
import { AreaFallback } from "@/components/ScreenFallbacks";
import { AccountSettings } from "@/features/account/AccountSettings";
import { AccountSkeleton } from "@/features/account/AccountSkeleton";
import { AreaScreen } from "@/features/hub/AreaScreen";
import { getShellTranslations } from "@/i18n/shellTranslations";
import { loadScreen } from "@/server/data/screen";

/** Accounts only, so it is not indexed. */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getShellTranslations();

  return {
    title: t("account.page.pageTitle"),
    robots: { index: false },
  };
}

/** The shell is static, its top bar over the board's skeleton; the account streams in once read (ADR 0018). */
export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <AreaFallback screen="account">
          <AccountSkeleton />
        </AreaFallback>
      }
    >
      <Account />
    </Suspense>
  );
}

/** Only an account comes in; a guest goes back to the hub. */
async function Account() {
  const screen = await loadScreen();

  if (!screen.account.user) {
    redirect("/");
  }

  return (
    <CourseScreen screen={screen}>
      <AreaScreen screen="account">
        <AccountSettings />
      </AreaScreen>
    </CourseScreen>
  );
}
