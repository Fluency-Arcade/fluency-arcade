import { hasMadeUp } from "@fluency-arcade/core/packs/index";
import { useQuery } from "@tanstack/react-query";
import { Suspense } from "react";

import { Screen } from "@/components/Screen";
import { Hub } from "@/features/hub/Hub";
import { LanguageStep } from "@/features/language/LanguageStep";
import { firstScreen } from "@/features/level-check/firstScreen";
import { LevelCheck } from "@/features/level-check/LevelCheck";
import { playedQuery } from "@/features/level-check/levelQueries";
import { useSettings } from "@/features/settings/SettingsProvider";

/** The hub's loading state: the dark grid alone, as every screen has while it loads. */
const LOADING = <Screen>{null}</Screen>;

/**
 * The first screen: the language step until a language is chosen, then the
 * level check for an account with no game yet on a device that hasn't had
 * it (`firstScreen`), else the hub. Finishing or skipping the check
 * remembers it, which shows the hub.
 */
export default function Home() {
  const { packId, levelCheck } = useSettings();
  // Asked only when the answer could show the check.
  const asks = packId != null && levelCheck == null && hasMadeUp(packId);
  const { data, isError } = useQuery({ ...playedQuery, enabled: asks });
  const screen = firstScreen({
    packId,
    levelCheck,
    played: isError ? "failed" : (data ?? "loading"),
  });

  // packId is null only on the language step; checked again for its type.
  if (screen === "language" || packId == null) {
    return <LanguageStep />;
  }

  if (screen === "loading") {
    return LOADING;
  }

  return screen === "check" ? (
    <Suspense fallback={LOADING}>
      <LevelCheck packId={packId} place="first" />
    </Suspense>
  ) : (
    <Hub packId={packId} />
  );
}
