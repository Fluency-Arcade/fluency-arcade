import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { ArrowNav } from "../../components/ArrowNav";
import { BookIcon } from "../../components/icons/BookIcon";
import { HubCard } from "./HubCard";
import { RememberedStudyCard } from "./RememberedStudyCard";

import n from "../../components/nav.module.css";

/** The 8×8 pixel play arrow, as an SVG path on a 0 0 8 8 viewBox, at its left edge like the other cards' icons. */
const PLAY_PATH = "M0 0h1v8h-1zM1 1h1v6h-1zM2 2h1v4h-1zM3 3h1v2h-1z";

/**
 * The hub's cards (board LayoutCalmHub*): the play cards together, SINGLE
 * PLAYER and `daily` (the daily challenge's card), then STUDY. The
 * leaderboards have no card while they cover only Gauntlet: Gauntlet's card
 * and game over link to them. STUDY opens the Wordbook as this browser left
 * it for `packId`. A page's fallback, with no pack yet, shows the same cards
 * with STUDY to plain `/wordbook`. The arrow keys move between the cards
 * (`ArrowNav`).
 */
export async function HubCards({
  daily,
  hub,
}: {
  daily: ReactNode;
  /** The chosen pack; none in the fallback. */
  hub?: { packId: string };
}) {
  const t = await getTranslations();
  const study = {
    className: n.cardStudy,
    name: t("nav.study"),
    line: t("nav.studyLine"),
    icon: <BookIcon className={n.cardIcon} />,
  };

  return (
    <ArrowNav className={n.hub} aria-label={t("nav.areasLabel")}>
      <HubCard
        href="/single-player"
        className={n.cardSingle}
        name={t("nav.single")}
        line={t("nav.singleLine")}
        icon={
          <svg
            viewBox="0 0 8 8"
            className={n.cardIcon}
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            <path fill="currentColor" d={PLAY_PATH} />
          </svg>
        }
      />
      {daily}
      {hub ? (
        <RememberedStudyCard packId={hub.packId} {...study} />
      ) : (
        <HubCard href="/wordbook" {...study} />
      )}
    </ArrowNav>
  );
}
