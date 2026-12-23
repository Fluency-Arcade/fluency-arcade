import {
  STUDY_EXERCISES,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent } from "react";

/**
 * A link's `?type=` (TRIPS YOU UP's gap sentences, #592): the exercise it
 * asks for, known from the first render so DECK can open on a deck that
 * plays it; null for none or an unknown one. `pick` saves it as TYPE, then
 * the param leaves the address, so a reload doesn't undo a TYPE picked
 * later; an unknown one is dropped unsaved.
 */
export function useAskedType(
  pick: (e: StudyExercise) => void,
): StudyExercise | null {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const raw = params.get("type");
  const asked = STUDY_EXERCISES.find((e) => e === raw) ?? null;
  const take = useEffectEvent(() => {
    if (asked) {
      pick(asked);
    }

    const rest = new URLSearchParams(params);

    rest.delete("type");
    router.replace(rest.size > 0 ? `${pathname}?${rest}` : pathname, {
      scroll: false,
    });
  });

  useEffect(() => {
    if (raw !== null) {
      take();
    }
  }, [raw]);

  return asked;
}
