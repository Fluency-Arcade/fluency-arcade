import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import { getTranslations } from "next-intl/server";

import { enterGrammar } from "@/features/language/server/packChoice";
import type { LearnContent } from "@/features/learn/learnPage";

import { LangSpan } from "../../components/LangSpan";

import u from "../../components/ui/ui.module.css";
import l from "./learn.module.css";

/**
 * The learn page's sample grammar points under the pack's total count;
 * nothing when the pack has none. Each one a game offers is a button that
 * opens Avalanche run on it (#1031), in a form with a bound server action
 * like PLAY, so a press before hydration still goes through. A plain
 * `<button>` with the shared button class rather than `Button`, whose
 * press sound is client code the server can't import.
 */
export async function LearnGrammar({
  lang,
  packId,
  grammar,
  count,
}: {
  lang: InterfaceLang;
  packId: string;
  grammar: LearnContent["grammar"];
  count: number;
}) {
  const t = await getTranslations({ locale: lang });

  if (grammar.length === 0) {
    return null;
  }

  return (
    <section className={l.section} aria-labelledby="learn-grammar">
      <h2 id="learn-grammar" className={l.heading}>
        {t("learn.grammarHeading", { n: count })}
      </h2>
      <ul className={l.grammar}>
        {grammar.map((g) => {
          const point = (
            <>
              <LangSpan t={g.form} className={l.grammarForm} />
              <LangSpan t={g.meaning} className={l.grammarMeaning} />
            </>
          );

          return (
            <li key={g.id}>
              {g.offered ? (
                <form action={enterGrammar.bind(null, packId, g.id)}>
                  <button
                    type="submit"
                    className={`${u.button} ${l.grammarPoint} ${l.grammarStart}`}
                  >
                    {point}
                  </button>
                </form>
              ) : (
                <span className={l.grammarPoint}>{point}</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
