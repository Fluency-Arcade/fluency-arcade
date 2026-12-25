import type { Round } from "@fluency-arcade/core/game/types";
import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import { getTranslations } from "next-intl/server";

import { LangSpan } from "../../components/LangSpan";

import r from "../road-signs/roadSigns.module.css";
import l from "./learn.module.css";

/** Road signs' page sample: one word on its sign and the four answers under it, the right one marked. */
export async function LearnSigns({
  lang,
  sample,
}: {
  lang: InterfaceLang;
  sample: Round;
}) {
  const t = await getTranslations({ locale: lang });
  const { prompt, options = [], reveal, answerLang } = sample;

  return (
    <section
      className={`${l.section} ${l.wordsSection}`}
      aria-labelledby="learn-signs"
    >
      <h2 id="learn-signs" className={l.heading}>
        {t("learn.signsHeading")}
      </h2>
      <div className={r.sample}>
        <LangSpan t={prompt} className={r.sampleSign} />
        <ul className={r.sampleAnswers}>
          {options.map((option) => (
            <li
              key={option}
              lang={answerLang.code}
              dir={answerLang.dir}
              className={
                option === reveal.text ? l.grammarForm : l.grammarMeaning
              }
            >
              {option}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
