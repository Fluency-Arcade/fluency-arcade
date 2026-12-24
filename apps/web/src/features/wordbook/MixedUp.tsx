import type { MixedPair } from "@fluency-arcade/core/features/wordbook/mixedUp";
import { langText, mainMeaning } from "@fluency-arcade/core/game/types";
import { findItem } from "@fluency-arcade/core/packs/index";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { LangSpan } from "../../components/LangSpan";
import { useBook } from "./useBook";

import b from "./boards.module.css";
import w from "./wordbook.module.css";

/** MIXED UP (#1212): the pair mixed up most, each its target word and main meaning, over how many times, and STUDY, which opens study mode on every mixed-up word. */
export function MixedUp({ pair: { itemIds, times } }: { pair: MixedPair }) {
  const t = useTranslations();
  const { pack } = useBook();
  const id = useId();
  const [a, b2] = itemIds.map((itemId) => findItem(pack, itemId));

  if (!a || !b2) {
    return null;
  }

  const { target, base } = pack.meta;
  const word = (item: typeof a) => (
    <span className={b.pairWord}>
      <LangSpan t={langText(target, item.target)} />{" "}
      <LangSpan
        t={langText(base, mainMeaning(item))}
        className={b.pairMeaning}
      />
    </span>
  );

  return (
    <div role="group" aria-labelledby={id} className={b.part}>
      <h3 id={id} className={`${b.caption} ${b.partTitle}`}>
        {t("wordbook.focus.mixedTitle")}
      </h3>
      <div className={`${b.weakRow} ${b.pairRow}`}>
        <span className={b.weakTopic}>
          <span className={`${b.weakName} ${b.pairWords}`}>
            {t.rich("wordbook.focus.mixedPair", {
              a: () => word(a),
              b: () => word(b2),
            })}
          </span>
          <span className={b.weakSolid}>
            {t("wordbook.focus.mixedTimes", { n: times })}
          </span>
        </span>
        <Link
          href="/study/session?deck=mixed"
          aria-label={t("wordbook.focus.mixedStudyAria", {
            a: a.target,
            b: b2.target,
          })}
          className={`${w.gold} ${b.action}`}
        >
          {t("study.study")}
        </Link>
      </div>
    </div>
  );
}
