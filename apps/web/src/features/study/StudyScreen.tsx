import { MenuScreen } from "../../components/MenuScreen";
import { MenuAccountCorner } from "../account/AccountCorner";
import { AreaBar } from "../hub/AreaBar";
import type { StudyShelf } from "./server/data/studyShelf";
import { Study } from "./Study";

/**
 * `/study` (#764): the deck shelf under the shared top bar, whose BACK goes
 * to the hub; a session swaps in its own bar. `shelf` is the account's
 * decks, null for a guest or a failed read.
 */
export function StudyScreen({ shelf }: { shelf: StudyShelf | null }) {
  return (
    <MenuScreen>
      <Study
        shelf={shelf}
        bar={<AreaBar screen="study" account={<MenuAccountCorner />} />}
      />
    </MenuScreen>
  );
}
