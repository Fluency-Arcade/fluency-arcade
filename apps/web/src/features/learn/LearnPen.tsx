import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import { getTranslations } from "next-intl/server";

import type { PenSample } from "@/features/learn/learnGamePage";
import { PenPicture } from "@/features/red-pen/PenPicture";

import { LangSpan } from "../../components/LangSpan";

import p from "../red-pen/redPen.module.css";
import l from "./learn.module.css";

/** Red pen's page sample: one sentence as the board chalks it, its wrong word in the red ring, with what it means and what the word should be. */
export async function LearnPen({
  lang,
  sample,
}: {
  lang: InterfaceLang;
  sample: PenSample;
}) {
  const t = await getTranslations({ locale: lang });
  const { sentence, pen, meaning } = sample;

  return (
    <section
      className={`${l.section} ${l.wordsSection}`}
      aria-labelledby="learn-pen"
    >
      <h2 id="learn-pen" className={l.heading}>
        {t("learn.penHeading")}
      </h2>
      <div className={p.sample}>
        <LangSpan t={meaning} className={l.grammarMeaning} />
        <PenPicture
          round={{ prompt: sentence, pen }}
          ringed
          className={p.pictureBig}
        />
        <span className={l.grammarMeaning}>
          {t("redPen.shouldBe")}{" "}
          <LangSpan
            t={{ ...sentence, text: pen.wrong.right }}
            className={l.grammarForm}
          />
        </span>
      </div>
    </section>
  );
}
