import { getPackShell } from "@fluency-arcade/core/packs/index";
import { type Topic, TOPICS } from "@fluency-arcade/core/packs/topics";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Redirect, useLocalSearchParams } from "expo-router";
import { Suspense } from "react";

import { Lesson } from "@/features/lessons/Lesson";
import { LessonFallback } from "@/features/lessons/LessonFallback";
import { topicLessonsQuery } from "@/features/lessons/lessonQueries";
import { useSettings } from "@/features/settings/SettingsProvider";

/**
 * A word lesson (#1342): `/study/lessons/<topic>?n=3` is the topic's third
 * lesson. An unknown topic or number goes to the topics screen.
 */
export default function LessonPage() {
  const { packId } = useSettings();
  const params = useLocalSearchParams<{ topic: string; n?: string }>();
  const topic = TOPICS.find((t) => t === params.topic);

  // No language chosen yet: back to the first screen, which asks for one.
  if (packId == null) {
    return <Redirect href="/" />;
  }

  if (!topic) {
    return <Redirect href="/study/lessons" />;
  }

  return (
    <Suspense fallback={<LessonFallback topic={topic} />}>
      <LessonOf packId={packId} topic={topic} n={params.n ?? ""} />
    </Suspense>
  );
}

function LessonOf({
  packId,
  topic,
  n,
}: {
  packId: string;
  topic: Topic;
  n: string;
}) {
  const {
    data: { lessons, notes },
  } = useSuspenseQuery(topicLessonsQuery(packId, topic));
  const number = /^[1-9]\d*$/.test(n) ? Number(n) : 0;
  const words = number > 0 ? lessons.at(number - 1) : undefined;

  if (!words) {
    return <Redirect href="/study/lessons" />;
  }

  return (
    <Lesson
      // Keyed by its address: another lesson starts from its own first step.
      key={`${packId}/${topic}/${n}`}
      pack={getPackShell(packId)}
      topic={topic}
      n={number}
      of={lessons.length}
      words={words}
      notes={notes}
    />
  );
}
