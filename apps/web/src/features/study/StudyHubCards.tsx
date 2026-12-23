import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";

import { getTranslationsIn } from "@/i18n/shellTranslations";

import { ArrowNav } from "../../components/ArrowNav";
import { BookIcon } from "../../components/icons/BookIcon";
import { HubCard } from "../hub/HubCard";
import { CardStackIcon } from "./DeckIcons";

import n from "../../components/nav.module.css";
import c from "../coach/coach.module.css";

/**
 * The study hub's cards (#1220), in the hub's card style: STUDY, which
 * opens study mode's options board, and WORDBOOK. It reads no study data,
 * so its fallback is the same cards in the static shell's language. Each
 * card is the size of the hub's, where the hub's sit: empty boxes hold the
 * room of the hub's coach strip and legal links. The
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
      <div className={`${c.coach} ${n.hubRoomAbove}`} aria-hidden="true" />
      <ArrowNav
        className={`${n.hub} ${n.hubPair}`}
        aria-label={t("study.hubLabel")}
      >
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
      <div className={n.hubRoomBelow} aria-hidden="true" />
    </main>
  );
}
