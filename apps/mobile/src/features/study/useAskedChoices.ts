import {
  STUDY_EXERCISES,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useEffectEvent } from "react";

import { askedParam } from "@/lib/askedParam";

/** The choices a link can ask the options board for. */
type Asked = { type: StudyExercise | null; topic: Topic | null };

/**
 * A link's `type` param (TRIPS YOU UP's gap sentences, #1211, as the web's
 * `?type=`) and `topic` (WEAKEST TOPIC's STUDY, #1245): the exercise and
 * the topic it asks for, known from the first render so DECK can open on a
 * deck that plays them; null for none, an unknown one or a topic the pack
 * doesn't offer (`topics`). `pick` saves each one asked, then both params
 * leave the route, so coming back doesn't undo a choice made later; an
 * unknown one is dropped unsaved.
 */
export function useAskedChoices(
  topics: readonly Topic[],
  pick: { type: (e: StudyExercise) => void; topic: (t: Topic) => void },
): Asked {
  const router = useRouter();
  const params = useLocalSearchParams<{
    type?: string | string[];
    topic?: string | string[];
  }>();
  const asked: Asked = {
    type: askedParam(STUDY_EXERCISES, params.type) ?? null,
    topic: askedParam(topics, params.topic) ?? null,
  };
  const take = useEffectEvent(() => {
    if (asked.type) {
      pick.type(asked.type);
    }

    if (asked.topic) {
      pick.topic(asked.topic);
    }

    router.setParams({ type: undefined, topic: undefined });
  });

  useEffect(() => {
    if (params.type !== undefined || params.topic !== undefined) {
      take();
    }
  }, [params.type, params.topic]);

  return asked;
}
