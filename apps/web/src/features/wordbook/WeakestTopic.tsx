import type { WeakTopic } from "@fluency-arcade/core/features/wordbook/weakestTopic";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId } from "react";

import b from "./boards.module.css";
import w from "./wordbook.module.css";

/** WEAKEST TOPIC (#1033): the topic's name over its SOLID words, and STUDY, which opens study mode on it (#1245). */
export function WeakestTopic({
  weak: { topic, solid, total },
}: {
  weak: WeakTopic;
}) {
  const t = useTranslations();
  const id = useId();
  const name = t(`topics.names.${topic}`);

  return (
    <div role="group" aria-labelledby={id} className={b.part}>
      <h3 id={id} className={`${b.caption} ${b.partTitle}`}>
        {t("wordbook.focus.weakTopicTitle")}
      </h3>
      <div className={b.weakRow}>
        <span className={b.weakTopic}>
          <span className={b.weakName}>{name}</span>
          <span className={b.weakSolid}>
            {t("wordbook.focus.weakTopicSolid", { solid, total })}
          </span>
        </span>
        <Link
          href={`/study/session?topic=${topic}`}
          aria-label={t("wordbook.focus.weakTopicStudyAria", {
            name: name.toLowerCase(),
          })}
          className={`${w.gold} ${b.action}`}
        >
          {t("study.study")}
        </Link>
      </div>
    </div>
  );
}
