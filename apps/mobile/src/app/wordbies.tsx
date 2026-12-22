import { WORDBIES_ID } from "@fluency-arcade/core/config/game";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { useQuery } from "@tanstack/react-query";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { Suspense, use, useEffect, useEffectEvent } from "react";

import { Screen } from "@/components/Screen";
import { bestQuery } from "@/features/duel/accountSaves";
import { useSettings } from "@/features/settings/SettingsProvider";
import { askedTopic } from "@/features/wordbies/askedTopic";
import { Wordbies } from "@/features/wordbies/Wordbies";
import { goBack } from "@/lib/goBack";

/** The `topic` param FOCUS TODAY's WEAKEST TOPIC opens Wordbies with (#1056). */
type Params = { topic?: string | string[] };

/**
 * A Wordbies run in the chosen language, at its own difficulty and Word
 * Strike's direction. A `topic` param the pack offers is saved as its
 * TOPIC, as the web's `?topic=` (#1033).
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
  const { difficultyFor, direction, setTopic } = useSettings();
  const pack = use(loadPack(packId));
  const { topic: param } = useLocalSearchParams<Params>();
  const { data: best = null, isLoading } = useQuery({
    ...bestQuery(packId, WORDBIES_ID),
    retry: false,
  });

  // The param then leaves the route, so coming back to the screen doesn't
  // undo a TOPIC the player picks later; an unknown topic is dropped unsaved.
  // The run reads its TOPIC at GO, so the saved one is the one it plays.
  const takeParam = useEffectEvent((asked: string | string[]) => {
    const topic = askedTopic(pack, asked);

    if (topic) {
      setTopic("wordbies", "words", topic);
    }

    router.setParams({ topic: undefined });
  });

  useEffect(() => {
    if (param !== undefined) {
      takeParam(param);
    }
  }, [param]);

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
