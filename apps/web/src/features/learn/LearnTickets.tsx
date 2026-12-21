import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import { getTranslations } from "next-intl/server";

import type { TicketSample } from "@/features/learn/learnGamePage";

import { LangSpan } from "../../components/LangSpan";

import l from "./learn.module.css";
import g from "./learnGame.module.css";

/** Ticket office's page sample: prompts as travellers say them, each with the ticket's answer. */
export async function LearnTickets({
  lang,
  samples,
}: {
  lang: InterfaceLang;
  samples: TicketSample[];
}) {
  const t = await getTranslations({ locale: lang });

  return (
    <section
      className={`${l.section} ${l.wordsSection}`}
      aria-labelledby="learn-tickets"
    >
      <h2 id="learn-tickets" className={l.heading}>
        {t("learn.ticketHeading")}
      </h2>
      <ul className={l.grammar}>
        {samples.map((s) => (
          <li key={s.id} className={l.grammarPoint}>
            <LangSpan t={s.prompt} className={l.grammarForm} />
            <span className={g.ticketAnswer}>{s.answer}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
