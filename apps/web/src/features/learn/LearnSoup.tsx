import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import { getTranslations } from "next-intl/server";

import type { SoupSample } from "@/features/learn/learnGamePage";

import { LangSpan } from "../../components/LangSpan";

import l from "./learn.module.css";

/** Letter soup's page sample: clues as a bowl shows them once found, each meaning with the word the pot hid for it. */
export async function LearnSoup({
  lang,
  samples,
}: {
  lang: InterfaceLang;
  samples: SoupSample[];
}) {
  const t = await getTranslations({ locale: lang });

  return (
    <section
      className={`${l.section} ${l.wordsSection}`}
      aria-labelledby="learn-soup"
    >
      <h2 id="learn-soup" className={l.heading}>
        {t("learn.soupHeading")}
      </h2>
      <ul className={l.grammar}>
        {samples.map((s) => (
          <li key={s.id} className={l.grammarPoint}>
            <LangSpan t={s.meaning} className={l.grammarMeaning} />
            <LangSpan t={s.word} className={l.grammarForm} />
          </li>
        ))}
      </ul>
    </section>
  );
}
