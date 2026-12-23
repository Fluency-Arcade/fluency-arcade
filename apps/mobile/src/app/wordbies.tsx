import { DIRECTIONS, WORDBIES_ID } from "@fluency-arcade/core/config/game";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { useQuery } from "@tanstack/react-query";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { Suspense, use, useEffect, useEffectEvent } from "react";

import { Screen } from "@/components/Screen";
import { bestQuery } from "@/features/duel/accountSaves";
import { useSettings } from "@/features/settings/SettingsProvider";
import { askedTopic } from "@/features/wordbies/askedTopic";
import { Wordbies } from "@/features/wordbies/Wordbies";
import { askedParam } from "@/lib/askedParam";
import { goBack } from "@/lib/goBack";

/** The params FOCUS TODAY opens Wordbies with: WEAKEST TOPIC's `topic` (#1056), TRIPS YOU UP's `direction` (#1211). */
type Params = Partial<Record<"topic" | "direction", string | string[]>>;

/**
 * A Wordbies run in the chosen language, at its own difficulty and Word
 * Strike's direction. A `topic` param the pack offers is saved as its
 * TOPIC, as the web's `?topic=` (#1033), and a `direction` param as the
 * direction, as the web's `?direction=` (#592).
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
 * The run, once the pack's words have arrived and the account's best
 * has been read, so BEST shows from the first frame. A read that fails
 * (offline) starts the run with no best, at once, rather than retrying.
 */
function WordbiesRun({ packId }: { packId: string }) {
  const router = useRouter();
  const { difficultyFor, direction, setDirection, setTopic } = useSettings();
  const pack = use(loadPack(packId));
  const { topic: topicParam, direction: directionParam } =
    useLocalSearchParams<Params>();
  const { data: best = null, isLoading } = useQuery({
    ...bestQuery(packId, WORDBIES_ID),
    retry: false,
  });

  // The params then leave the route, so coming back to the screen doesn't
  // undo a setting the player picks later; an unknown value is dropped
  // unsaved. Both are saved on the ready screen, before GO starts the run.
  const takeParams = useEffectEvent(() => {
    const topic = askedTopic(pack, topicParam);
    const way = askedParam(DIRECTIONS, directionParam);

    if (topic) {
      setTopic("wordbies", "words", topic);
    }

    if (way) {
      setDirection(way);
    }

    router.setParams({ topic: undefined, direction: undefined });
  });

  useEffect(() => {
    if (topicParam !== undefined || directionParam !== undefined) {
      takeParams();
    }
  }, [topicParam, directionParam]);

  if (isLoading) {
    return <Screen>{null}</Screen>;
  }

  return (
    <Wordbies
      pack={pack}
      difficulty={difficultyFor("wordbies")}
      direction={direction}
      best={best}
      onBack={() => goBack(router, "/arcade")}
    />
  );
}
