import {
  STUDY_EXERCISES,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent } from "react";

/** The choices a link can ask the options board for. */
type Asked = { type: StudyExercise | null; topic: Topic | null };

/**
 * A link's `?type=` (TRIPS YOU UP's gap sentences, #592) and `?topic=`
 * (WEAKEST TOPIC's STUDY, #1245): the exercise and the topic it asks for,
 * known from the first render so DECK can open on a deck that plays them;
 * null for none, an unknown one or a topic the pack doesn't offer
 * (`topics`). `pick` saves each one asked, then both params leave the
 * address at once, so a reload doesn't undo a choice made later; an
 * unknown one is dropped unsaved.
 */
export function useAskedChoices(
  topics: readonly Topic[],
  pick: { type: (e: StudyExercise) => void; topic: (t: Topic) => void },
): Asked {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const rawType = params.get("type");
  const rawTopic = params.get("topic");
  const asked: Asked = {
    type: STUDY_EXERCISES.find((e) => e === rawType) ?? null,
    topic: topics.find((t) => t === rawTopic) ?? null,
  };
  const take = useEffectEvent(() => {
    if (asked.type) {
      pick.type(asked.type);
    }

    if (asked.topic) {
      pick.topic(asked.topic);
    }

    const rest = new URLSearchParams(params);

    rest.delete("type");
    rest.delete("topic");
    router.replace(rest.size > 0 ? `${pathname}?${rest}` : pathname, {
      scroll: false,
    });
  });

  useEffect(() => {
    if (rawType !== null || rawTopic !== null) {
      take();
    }
  }, [rawType, rawTopic]);

  return asked;
}
