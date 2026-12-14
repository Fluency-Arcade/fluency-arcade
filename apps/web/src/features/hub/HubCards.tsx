import type { Direction } from "@fluency-arcade/core/game/types";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { ArrowNav } from "../../components/ArrowNav";
import { BookIcon } from "../../components/icons/BookIcon";
import { SWORD_PATHS } from "../../components/pixelSwords";
import { HubCard, HubCardFace, LockedHubCard } from "./HubCard";
import { StudyHubCard } from "./StudyHubCard";

import n from "../../components/nav.module.css";

/** The 8×8 pixel play arrow, as an SVG path on a 0 0 8 8 viewBox, at its left edge like the other cards' icons. */
const PLAY_PATH = "M0 0h1v8h-1zM1 1h1v6h-1zM2 2h1v4h-1zM3 3h1v2h-1z";

/**
 * The hub's cards (board LayoutCalmHub*): the play cards together, SINGLE
 * PLAYER, MULTIPLAYER (board ArMpHubDesk: Versus and Arena behind one card,
 * #418) and `daily` (the daily challenge's card), then STUDY. The
 * leaderboards have no card while they cover only Gauntlet: Gauntlet's card
 * and game over link to them. STUDY opens study mode, its line counting the
 * cards due (#764), and MULTIPLAYER is for accounts only (#519, #418):
 * `signedIn`, read on the server with the page, opens the Multiplayer page,
 * and a guest's card is locked (`LockedHubCard`, board ArMpHubGuestDesk). A
 * page's fallback, with no pack or account yet, shows the same cards with
 * STUDY's line without a count and MULTIPLAYER's frame with its line kept
 * empty, as the DAILY card's is: the line depends on the account, so it is
 * never guessed. Keys: the arrow keys move between the cards (`ArrowNav`),
 * M opens MULTIPLAYER.
 */
export async function HubCards({
  daily,
  hub,
}: {
  daily: ReactNode;
  /** Whether an account is signed in, and its due cards per direction (null for a guest); none in the fallback. */
  hub?: { signedIn: boolean; studyDue: Record<Direction, number> | null };
}) {
  const t = await getTranslations();
  const multiplayer = {
    className: n.cardMultiplayer,
    name: t("nav.multiplayer"),
    line: t("nav.multiplayerLine"),
    icon: (
      <svg
        viewBox="0 0 8 8"
        className={n.cardIcon}
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <path fill="currentColor" d={SWORD_PATHS[0]} />
        <path className={n.cardIconSecond} d={SWORD_PATHS[1]} />
      </svg>
    ),
  };
  const study = {
    className: n.cardStudy,
    name: t("nav.study"),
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
      {!hub ? (
        <div
          className={`${n.card} ${n.cardMultiplayer} ${n.cardIdle}`}
          aria-hidden="true"
        >
          <HubCardFace {...multiplayer} line={"\u00a0"} />
        </div>
      ) : hub.signedIn ? (
        <HubCard href="/multiplayer" hotkey="m" {...multiplayer} />
      ) : (
        <LockedHubCard {...multiplayer} line={t("nav.guestLine")} />
      )}
      {daily}
      {hub ? (
        <StudyHubCard due={hub.studyDue} {...study} />
      ) : (
        <HubCard href="/study" {...study} line={t("nav.studyLine")} />
      )}
    </ArrowNav>
  );
}
