import { type ReactNode, Suspense } from "react";

import { AreaScreen } from "../hub/AreaScreen";
import { AccountGate } from "./AccountGate";
import { WordStatsSkeleton } from "./WordStatsSkeleton";

import w from "./wordbook.module.css";

/**
 * `/wordbook/words/[itemId]`: a word stats page (#647) under the shared top
 * bar; BACK goes to the Wordbook. `children` is the page the URL names, from
 * the server, its skeleton holding its place until it arrives; a guest is
 * asked to sign in instead.
 */
export function WordStatsScreen({ children }: { children: ReactNode }) {
  return (
    <AreaScreen screen="wordStats">
      <main className={w.body}>
        <AccountGate>
          <Suspense fallback={<WordStatsSkeleton />}>{children}</Suspense>
        </AccountGate>
      </main>
    </AreaScreen>
  );
}
