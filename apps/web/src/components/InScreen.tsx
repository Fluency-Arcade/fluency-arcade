import type { ReactNode } from "react";

import { loadScreen } from "@/server/data/screen";

import { CourseScreen } from "./CourseScreen";

/**
 * A page's Suspense hole: reads the chosen pack and the player's account, and
 * renders `children` with them, the interface in the course's language.
 */
export async function InScreen({ children }: { children: ReactNode }) {
  return <CourseScreen screen={await loadScreen()}>{children}</CourseScreen>;
}
