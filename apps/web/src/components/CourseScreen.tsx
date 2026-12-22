import { courseLang } from "@fluency-arcade/core/i18n/courseLang";
import type { ReactNode } from "react";

import { InterfaceText } from "@/i18n/InterfaceText";
import type { Screen } from "@/server/data/screen";

import { ScreenProvider } from "./ScreenAccount";

/**
 * A screen in a course, inside its page's Suspense hole: the chosen pack and
 * the account the hole read, and the interface in the course's base
 * language (ADR 0001, ADR 0037).
 */
export function CourseScreen({
  screen,
  children,
}: {
  screen: Screen;
  children: ReactNode;
}) {
  return (
    <ScreenProvider {...screen}>
      <InterfaceText lang={courseLang(screen.packId)}>{children}</InterfaceText>
    </ScreenProvider>
  );
}
