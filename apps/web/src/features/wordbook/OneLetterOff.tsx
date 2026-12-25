import type { OneLetterOff as Slips } from "@fluency-arcade/core/features/wordbook/oneLetterOff";
import { langText, mainMeaning } from "@fluency-arcade/core/game/types";
import { findItem } from "@fluency-arcade/core/packs/index";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { LangSpan, wordBreakStyle } from "../../components/LangSpan";
import { useBook } from "./useBook";

import b from "./boards.module.css";
import w from "./wordbook.module.css";

/**
 * ONE LETTER OFF (#1296): the worst slip word, its right spelling with the
 * slipped letter on gold beside what was typed, over its main meaning; how
 * many slip words there are and their slips; and STUDY, which opens study
 * mode on them as a typed drill.
 */
export function OneLetterOff({
  slips: { words, slips, worst },
}: {
  slips: Slips;
}) {
  const t = useTranslations();
  const { pack } = useBook();
  const id = useId();
  const item = findItem(pack, worst.itemId);

  if (!item) {
    return null;
  }

  const { form, given, mark } = worst;
  const { target, base } = pack.meta;
  const spelling = langText(target, form);

  return (
    <div role="group" aria-labelledby={id} className={b.part}>
      <h3 id={id} className={`${b.caption} ${b.partTitle}`}>
        {t("wordbook.focus.slipsTitle")}
      </h3>
      <div className={`${b.weakRow} ${b.slipRow}`}>
        <span className={`${b.weakTopic} ${b.slipWord}`}>
          <span
            role="img"
            aria-label={t("wordbook.focus.slipsRow", {
              word: form,
              typed: given,
            })}
            className={`${b.weakName} ${b.pairWords} ${b.slipSpelling}`}
          >
            <span
              lang={spelling.lang}
              dir={spelling.dir}
              style={wordBreakStyle(spelling)}
            >
              {form.slice(0, mark.from)}
              <mark className={b.slipMark}>
                {form.slice(mark.from, mark.to)}
              </mark>
              {form.slice(mark.to)}
            </span>
            <s lang={spelling.lang} dir={spelling.dir} className={b.slipTyped}>
              {given}
            </s>
          </span>
          <LangSpan
            t={langText(base, mainMeaning(item))}
            className={`${b.pairMeaning} ${b.slowWord}`}
          />
        </span>
        <span className={b.slipEnd}>
          <span className={b.troubleStat}>
            <span className={b.troubleRight}>
              {t("wordbook.focus.slipsWords", { n: words })}
            </span>
            <span className={b.troubleMissed}>
              {t("wordbook.focus.slipsCount", { n: slips })}
            </span>
          </span>
          <Link
            href="/study/session?deck=slips"
            aria-label={t("wordbook.focus.slipsStudyAria", {
              n: words,
              word: item.target,
            })}
            className={`${w.gold} ${b.action}`}
          >
            {t("study.study")}
          </Link>
        </span>
      </div>
    </div>
  );
}
