import { type Topic, TOPICS } from "@fluency-arcade/core/packs/topics";
import { getTranslations } from "next-intl/server";

import { ArrowNav } from "../../components/ArrowNav";
import { TopicTile } from "./TopicTile";

import c from "./lessons.module.css";

/**
 * The topics screen (#1299): one tile per topic the pack offers, in the
 * topics' fixed order, five across on a desktop and a landscape tablet, two
 * on a phone and a portrait tablet. The arrow keys move between the tiles
 * (`ArrowNav`). `topics` is null in the page's fallback, before the pack is
 * read: every pack offers all ten topics (`topicLessons.test.mts`), so it
 * draws their ten tiles, names in place, with the squares' and the count's
 * room empty.
 */
export async function TopicsScreen({
  topics,
}: {
  topics: readonly { topic: Topic; lessons: number }[] | null;
}) {
  const t = await getTranslations();

  return (
    <main className={c.topics}>
      <ArrowNav className={c.tiles} aria-label={t("lessons.topicsLabel")}>
        {topics
          ? topics.map(({ topic, lessons }) => (
              <TopicTile key={topic} topic={topic} lessons={lessons} />
            ))
          : TOPICS.map((topic) => (
              <span key={topic} className={c.tile}>
                <span className={c.tileName}>{t(`topics.names.${topic}`)}</span>
                <span className={c.tileSquares} />
                <span className={c.tileCount}>&nbsp;</span>
              </span>
            ))}
      </ArrowNav>
    </main>
  );
}
