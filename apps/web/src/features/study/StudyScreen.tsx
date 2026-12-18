import type { StudyShelf } from "@fluency-arcade/core/features/study/studyShelf";

import { MenuScreen } from "../../components/MenuScreen";
import { MenuAccountCorner } from "../account/AccountCorner";
import { AreaBar } from "../hub/AreaBar";
import { Study } from "./Study";
import type { LinkedSet } from "./studyDealing";

/**
 * `/study` (#764): the deck shelf under the shared top bar, whose BACK goes
 * to the hub; a session swaps in its own bar. `shelf` is the account's
 * decks, null for a guest or a failed read.
 */
export function StudyScreen({
  shelf,
  linked,
  dueOpen,
}: {
  shelf: StudyShelf | null;
  /** Opened on a linked deck: a story mode scene's STUDY step (BACK goes to the scene) or a game over's STUDY MISSED. */
  linked: LinkedSet | null;
  /** Opened from the Wordbook's PRACTISE N DUE (`?deck=due`): DUE's exercise list opens at once. */
  dueOpen: boolean;
}) {
  return (
    <MenuScreen>
      <Study
        shelf={shelf}
        linked={linked}
        dueOpen={dueOpen}
        bar={
          <AreaBar
            screen="study"
            scene={
              linked?.set === "scene"
                ? { back: `/story/${linked.id}` }
                : undefined
            }
            account={<MenuAccountCorner />}
          />
        }
      />
    </MenuScreen>
  );
}
