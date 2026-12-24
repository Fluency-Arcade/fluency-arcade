import { secondsText } from "@fluency-arcade/core/features/wordbook/rowText";
import type { SlowWords } from "@fluency-arcade/core/features/wordbook/wordbook";
import { langText } from "@fluency-arcade/core/game/types";
import { findItem } from "@fluency-arcade/core/packs/index";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { LangSpan } from "../../components/LangSpan";
import { useBook } from "./useBook";

import b from "./boards.module.css";
import w from "./wordbook.module.css";

/** RIGHT BUT SLOW (#1212): how many words are known but slow, over the slowest and its typical time, and STUDY, which opens study mode on them. */
export function RightButSlow({
  slow: { count, slowest },
}: {
  slow: SlowWords;
}) {
  const t = useTranslations();
  const { pack } = useBook();
  const id = useId();
  const item = findItem(pack, slowest.itemId);

  if (!item) {
    return null;
  }

  return (
    <div role="group" aria-labelledby={id} className={b.part}>
      <h3 id={id} className={`${b.caption} ${b.partTitle}`}>
        {t("wordbook.focus.slowTitle")}
      </h3>
      <div className={b.weakRow}>
        <span className={b.weakTopic}>
          <span className={b.weakName}>
            {t("wordbook.focus.slowCount", { n: count })}
          </span>
          <span className={b.weakSolid}>
            {t.rich("wordbook.focus.slowest", {
              word: () => (
                <LangSpan
                  t={langText(pack.meta.target, item.target)}
                  className={b.slowWord}
                />
              ),
              seconds: secondsText(slowest.typicalMs, t),
            })}
          </span>
        </span>
        <Link
          href="/study/session?deck=slow"
          aria-label={t("wordbook.focus.slowStudyAria", { n: count })}
          className={`${w.gold} ${b.action}`}
        >
          {t("study.study")}
        </Link>
      </div>
    </div>
  );
}
