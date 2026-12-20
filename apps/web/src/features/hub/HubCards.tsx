import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import type { ReactNode } from "react";

import { getTranslationsIn } from "@/i18n/shellTranslations";

import { ArrowNav } from "../../components/ArrowNav";
import { BookIcon } from "../../components/icons/BookIcon";
import {
  type StoryHub,
  StoryHubCard,
  StoryHubCardWaiting,
} from "../story/StoryHubCard";
import { StoryIcon } from "../story/StoryIcons";
import { HubCard } from "./HubCard";

import n from "../../components/nav.module.css";

/** The 8×8 pixel play arrow, as an SVG path on a 0 0 8 8 viewBox, at its left edge like the other cards' icons. */
const PLAY_PATH = "M0 0h1v8h-1zM1 1h1v6h-1zM2 2h1v4h-1zM3 3h1v2h-1z";

/**
 * The hub's cards (board LayoutCalmHub*): STORY first where the pack has
 * scenes (#594, St57AHub), then the play cards together, ARCADE and
 * `daily` (the daily challenge's card), then STUDY, which opens study
 * mode. Each card is an icon, a name and a chevron, with no line under the
 * name (Matt, #823). A page's fallback, with no pack or account yet, shows
 * the same cards, STORY waiting; a pack without scenes leaves STORY's slot
 * empty, so no card moves when its hub arrives. The arrow keys move between the cards (`ArrowNav`).
 */
export async function HubCards({
  daily,
  hub,
  locale,
}: {
  daily: ReactNode;
  /** The fallback's language, the static shell's; none is the course's. */
  locale?: InterfaceLang;
  /** Story mode (null for a pack without it); none in the fallback. */
  hub?: { story: StoryHub | null };
}) {
  const t = await getTranslationsIn(locale);
  const study = {
    className: n.cardStudy,
    name: t("nav.study"),
    icon: <BookIcon className={n.cardIcon} />,
  };
  const storyIcon = <StoryIcon className={n.cardIcon} />;

  return (
    <ArrowNav className={n.hub} aria-label={t("nav.areasLabel")}>
      {hub ? (
        hub.story ? (
          <StoryHubCard story={hub.story} icon={storyIcon} />
        ) : (
          // A course without story mode: its slot keeps STORY's room, empty,
          // so the cards hold the fallback's places (#1059).
          <div className={n.cardSlot} aria-hidden="true" />
        )
      ) : (
        <StoryHubCardWaiting icon={storyIcon} />
      )}
      <HubCard
        href="/arcade"
        className={n.cardArcade}
        name={t("nav.arcade")}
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
      <HubCard href="/study" {...study} />
    </ArrowNav>
  );
}
