import {
  STUDY_EXERCISES,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useEffectEvent } from "react";

import { askedParam } from "@/lib/askedParam";

/**
 * A link's `type` param (TRIPS YOU UP's gap sentences, #1211, as the web's
 * `?type=`): the exercise it asks for, known from the first render so DECK
 * can open on a deck that plays it; null for none or an unknown one.
 * `pick` saves it as TYPE, then the param leaves the route, so coming back
 * doesn't undo a TYPE picked later; an unknown one is dropped unsaved.
 */
export function useAskedType(
  pick: (e: StudyExercise) => void,
): StudyExercise | null {
  const router = useRouter();
  const { type: param } = useLocalSearchParams<{ type?: string | string[] }>();
  const asked = askedParam(STUDY_EXERCISES, param) ?? null;
  const take = useEffectEvent(() => {
    if (asked) {
      pick(asked);
    }

    router.setParams({ type: undefined });
  });

  useEffect(() => {
    if (param !== undefined) {
      take();
    }
  }, [param]);

  return asked;
}
