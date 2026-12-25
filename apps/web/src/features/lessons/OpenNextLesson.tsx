"use client";

import { nextLesson } from "@fluency-arcade/core/features/lessons/lessonsDone";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useChosenPackId } from "../language/ChosenPack";
import { TOPICS_PATH } from "./topicsPath";
import { useLessonsDone } from "./useLessonsDone";

/**
 * A topic's address with no lesson number: goes on to its next lesson not
 * done. Which that is only this browser knows (done lessons live in its
 * storage, #1299), so the server can't redirect there itself; the page
 * shows the lesson's skeleton until the stored lessons are read. Renders
 * nothing.
 */
export function OpenNextLesson({
  topic,
  lessons,
}: {
  topic: Topic;
  /** How many lessons the topic has. */
  lessons: number;
}) {
  const router = useRouter();
  const { done, known } = useLessonsDone(useChosenPackId() ?? "");
  const next = nextLesson(done[topic], lessons);

  useEffect(() => {
    if (known) {
      router.replace(`${TOPICS_PATH}/${topic}?n=${String(next)}`);
    }
  }, [router, known, topic, next]);

  return null;
}
