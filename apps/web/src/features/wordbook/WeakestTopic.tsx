import { WORDBIES_ID } from "@fluency-arcade/core/config/game";
import type { WeakTopic } from "@fluency-arcade/core/features/wordbook/weakestTopic";
import { gameHref } from "@fluency-arcade/core/game/gamePaths";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId } from "react";

import b from "./boards.module.css";
import w from "./wordbook.module.css";

/** WEAKEST TOPIC (#1033): the topic's name over its SOLID words, and PLAY, which opens Wordbies on it. */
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
          href={`${gameHref(WORDBIES_ID)}?topic=${topic}`}
          aria-label={t("wordbook.focus.weakTopicPlayAria", {
            name: name.toLowerCase(),
          })}
          className={`${w.gold} ${b.action}`}
        >
          {t("wordbook.play")}
        </Link>
      </div>
    </div>
  );
}
