import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";

import { ArrowNav } from "../../components/ArrowNav";
import { BookIcon } from "../../components/icons/BookIcon";
import { cardNameFit } from "../hub/cardNameFit";
import { HubCard } from "../hub/HubCard";
import {
  CardStackIcon,
  FramedPictureIcon,
  LessonSquaresIcon,
} from "./DeckIcons";

import n from "../../components/nav.module.css";
import c from "../coach/coach.module.css";

/**
 * The study hub's cards (#1220), in the hub's card style: LESSONS (word
 * lessons, #1299), STUDY, which opens study mode's options board, WORDBOOK
 * and GALLERY (#1292). It reads no study data,
 * so its fallback is the same cards. Each
 * card is the size of the hub's, where the hub's sit: empty boxes hold the
 * room of the hub's coach strip and legal links. The
 * arrow keys move between the cards (`ArrowNav`).
 */
export async function StudyHubCards() {
  const t = await getTranslations();

  return (
    <main className={n.hubMain}>
      <div className={`${c.coach} ${n.hubRoomAbove}`} aria-hidden="true" />
      <ArrowNav
        className={`${n.hub} ${n.hubStudy}`}
        style={
          cardNameFit([
            t("lessons.title"),
            t("nav.study"),
            t("study.wordbook"),
            t("gallery.title"),
          ]) as CSSProperties
        }
        aria-label={t("study.hubLabel")}
      >
        <HubCard
          href="/study/lessons"
          className={n.cardStudy}
          name={t("lessons.title")}
          icon={<LessonSquaresIcon className={n.cardIcon} />}
        />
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
        <HubCard
          href="/wordbook/gallery"
          className={n.cardStudy}
          name={t("gallery.title")}
          icon={<FramedPictureIcon className={n.cardIcon} />}
        />
      </ArrowNav>
      <div className={n.hubRoomBelow} aria-hidden="true" />
    </main>
  );
}
