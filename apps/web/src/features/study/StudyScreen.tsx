import { MenuScreen } from "../../components/MenuScreen";
import { MenuAccountCorner } from "../account/AccountCorner";
import { AreaBar } from "../hub/AreaBar";
import type { StudyShelf } from "./server/data/studyShelf";
import { Study } from "./Study";
import type { StudyScene } from "./studyDealing";

/**
 * `/study` (#764): the deck shelf under the shared top bar, whose BACK goes
 * to the hub; a session swaps in its own bar. `shelf` is the account's
 * decks, null for a guest or a failed read.
 */
export function StudyScreen({
  shelf,
  scene,
  dueOpen,
}: {
  shelf: StudyShelf | null;
  /** Opened from a story mode scene's STUDY step: its deck, and BACK goes to the scene. */
  scene: StudyScene | null;
  /** Opened from the Wordbook's PRACTISE N DUE (`?deck=due`): DUE's exercise list opens at once. */
  dueOpen: boolean;
}) {
  return (
    <MenuScreen>
      <Study
        shelf={shelf}
        scene={scene}
        dueOpen={dueOpen}
        bar={
          <AreaBar
            screen="study"
            scene={scene ? { back: `/story/${scene.id}` } : undefined}
            account={<MenuAccountCorner />}
          />
        }
      />
    </MenuScreen>
  );
}
