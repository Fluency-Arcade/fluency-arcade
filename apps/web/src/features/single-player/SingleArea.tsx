import type { MissedLists } from "@fluency-arcade/core/features/study/missedLists";

import { MenuAccountCorner } from "../account/AccountCorner";
import { AreaBar } from "../hub/AreaBar";
import { SoloMenuCards } from "./SoloMenuCards";
import { SoloScreen } from "./SoloScreen";

import n from "../../components/nav.module.css";

/**
 * `/play`: the Single player area (board LayoutSet): BACK to the hub, the
 * yellow title strip, and the minigame cards with their settings and how-to
 * panel; Escape goes back too. It is swapped for a duel while one is
 * played. `missed` is the account's missed items, which a practice duel
 * deals; null for a guest.
 */
export function SinglePlayerScreen({ missed }: { missed: MissedLists | null }) {
  return (
    <SoloScreen
      missed={missed}
      menu={
        <div className={n.screen}>
          <AreaBar screen="single" account={<MenuAccountCorner />} />
          <SoloMenuCards />
        </div>
      }
    />
  );
}
