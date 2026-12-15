import type { Direction } from "@fluency-arcade/core/game/types";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { ArrowNav } from "../../components/ArrowNav";
import { BookIcon } from "../../components/icons/BookIcon";
import {
  type StoryHub,
  StoryHubCard,
  StoryHubCardWaiting,
} from "../story/StoryHubCard";
import { StoryIcon } from "../story/StoryIcons";
import { HubCard } from "./HubCard";
import { StudyHubCard } from "./StudyHubCard";

import n from "../../components/nav.module.css";

/** The 8×8 pixel play arrow, as an SVG path on a 0 0 8 8 viewBox, at its left edge like the other cards' icons. */
const PLAY_PATH = "M0 0h1v8h-1zM1 1h1v6h-1zM2 2h1v4h-1zM3 3h1v2h-1z";

/**
 * The hub's cards (board LayoutCalmHub*): STORY first where the pack has
 * scenes (#594, St57AHub), then the play cards together, SINGLE
 * PLAYER and `daily` (the daily challenge's card), then STUDY. STUDY opens study mode, its line counting the
 * cards due (#764). A page's fallback, with no pack or account yet, shows the
 * same cards: STORY waiting, with an empty line (only a pack with scenes
 * keeps it once the hub arrives), and STUDY's line without a count. The arrow keys move between
 * the cards (`ArrowNav`).
 */
export async function HubCards({
  daily,
  hub,
}: {
  daily: ReactNode;
  /** An account's due cards per direction (null for a guest), and story mode (null for a pack without it); none in the fallback. */
  hub?: {
    studyDue: Record<Direction, number> | null;
    story: StoryHub | null;
  };
}) {
  const t = await getTranslations();
  const study = {
    className: n.cardStudy,
    name: t("nav.study"),
    icon: <BookIcon className={n.cardIcon} />,
  };
  const storyIcon = <StoryIcon className={n.cardIcon} />;

  return (
    <ArrowNav className={n.hub} aria-label={t("nav.areasLabel")}>
      {hub ? (
        hub.story && <StoryHubCard story={hub.story} icon={storyIcon} />
      ) : (
        <StoryHubCardWaiting icon={storyIcon} />
      )}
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
        <StudyHubCard due={hub.studyDue} {...study} />
      ) : (
        <HubCard href="/study" {...study} line={t("nav.studyLine")} />
      )}
    </ArrowNav>
  );
}
