import { DIRECTIONS, WORDBIES_ID } from "@fluency-arcade/core/config/game";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { useQuery } from "@tanstack/react-query";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { Suspense, use, useEffect, useEffectEvent } from "react";

import { Screen } from "@/components/Screen";
import { useArcadeBook } from "@/features/arcade/arcadeBook";
import { bestQuery } from "@/features/duel/accountSaves";
import { useSettings } from "@/features/settings/SettingsProvider";
import { Wordbies } from "@/features/wordbies/Wordbies";
import { askedParam } from "@/lib/askedParam";
import { goBack } from "@/lib/goBack";

/** The param FOCUS TODAY opens Wordbies with: TRIPS YOU UP's `direction` (#1211). */
type Params = Partial<Record<"direction", string | string[]>>;

/**
 * A Wordbies run in the chosen language, at its own difficulty and Word
 * Strike's direction, from the arcade's words (#1247). A `direction` param
 * is saved as the direction, as the web's `?direction=` (#592).
 */
export default function WordbiesPage() {
  const { packId } = useSettings();

  // No language chosen yet: back to the first screen, which asks for one.
  if (packId == null) {
    return <Redirect href="/" />;
  }

  return (
    <Suspense fallback={<Screen>{null}</Screen>}>
      <WordbiesRun packId={packId} />
    </Suspense>
  );
}

/**
 * The run, once the pack's words have arrived and the account's best and
 * Wordbook have been read, so BEST shows from the first frame and START
 * deals the Wordbook's words. A read that fails (offline) starts the run
 * with no best, or a guest's words, at once, rather than retrying.
 */
function WordbiesRun({ packId }: { packId: string }) {
  const router = useRouter();
  const { difficultyFor, direction, setDirection } = useSettings();
  const pack = use(loadPack(packId));
  const { direction: directionParam } = useLocalSearchParams<Params>();
  const book = useArcadeBook(packId);
  const { data: best = null, isLoading } = useQuery({
    ...bestQuery(packId, WORDBIES_ID),
    retry: false,
  });

  // The param then leaves the route, so coming back to the screen doesn't
  // undo a direction the player picks later; an unknown value is dropped
  // unsaved. It is saved on the ready screen, before GO starts the run.
  const takeParams = useEffectEvent(() => {
    const way = askedParam(DIRECTIONS, directionParam);

    if (way) {
      setDirection(way);
    }

    router.setParams({ direction: undefined });
  });

  useEffect(() => {
    if (directionParam !== undefined) {
      takeParams();
    }
  }, [directionParam]);

  if (isLoading || book.waiting) {
    return <Screen>{null}</Screen>;
  }

  return (
    <Wordbies
      pack={pack}
      difficulty={difficultyFor("wordbies")}
      direction={direction}
      book={book.arcade}
      best={best}
      onBack={() => goBack(router, "/arcade")}
    />
  );
}
