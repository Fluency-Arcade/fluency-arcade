import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";

import { getTranslationsIn } from "@/i18n/shellTranslations";

import { ArrowNav } from "../../components/ArrowNav";
import { BookIcon } from "../../components/icons/BookIcon";
import { HubCard } from "../hub/HubCard";
import { CardStackIcon } from "./DeckIcons";

import n from "../../components/nav.module.css";

/**
 * The study hub's cards (#1220), in the hub's card style: STUDY, which
 * opens study mode's options board, and WORDBOOK. It reads no study data,
 * so its fallback is the same cards in the static shell's language. The
 * arrow keys move between the cards (`ArrowNav`).
 */
export async function StudyHubCards({
  locale,
}: {
  /** The fallback's language, the static shell's; none is the course's. */
  locale?: InterfaceLang;
}) {
  const t = await getTranslationsIn(locale);

  return (
    <main className={n.hubMain}>
      <ArrowNav className={n.hub} aria-label={t("study.hubLabel")}>
        <HubCard
          href="/study/session"
          className={n.cardStudy}
          name={t("nav.study")}
          icon={<CardStackIcon className={n.cardIcon} />}
        />
        <HubCard
          href="/wordbook"
          className={n.cardStudy}
          name={t("study.wordbook")}
          icon={<BookIcon className={n.cardIcon} />}
        />
      </ArrowNav>
    </main>
  );
}
