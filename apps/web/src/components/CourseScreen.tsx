import type { ReactNode } from "react";

import type { Screen } from "@/server/data/screen";

import { ScreenProvider } from "./ScreenAccount";

/**
 * A screen in a course, inside its page's Suspense hole: the chosen pack and
 * the account the hole read. The page's shell is already in the course's
 * base language (ADR 0001, ADR 0037).
 */
export function CourseScreen({
  screen,
  children,
}: {
  screen: Screen;
  children: ReactNode;
}) {
  return <ScreenProvider {...screen}>{children}</ScreenProvider>;
}
