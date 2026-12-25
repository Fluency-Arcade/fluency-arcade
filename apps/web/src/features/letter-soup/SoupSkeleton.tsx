import { initialSoup } from "@fluency-arcade/core/features/letter-soup/soupRun";

import type { Translator } from "@/i18n/translator";

import { Skeleton } from "../../components/Skeleton";
import { ModeBarSkeleton } from "../duel/DuelSkeleton";
import { SoupHud } from "./SoupHud";
import { SoupScene } from "./SoupScene";

import styles from "../duel/game.module.css";
import s from "./letterSoup.module.css";

/** The clue blocks the skeleton shows: the most a bowl has (HARD's). */
const CLUE_BLOCKS = 6;

/**
 * A Letter soup run's frame while its page loads (#1290), in `LetterSoup`'s
 * classes: the bar (BACK and the sound button), and the board with a fresh
 * run's HUD and stall (`initialSoup`), the pot's outline and six clue
 * blocks. The difficulty and this browser's days aren't known yet, so no
 * sign hangs and the pot has no lid.
 */
export function SoupSkeleton({ t }: { t: Translator }) {
  const fresh = initialSoup(null);

  return (
    <Skeleton status={t("nav.loading")}>
      <div
        className={`${styles.screen} ${styles.arcadeScreen} ${styles.edgeScreen} ${s.screen}`}
      >
        <ModeBarSkeleton t={t} />
        <div className={`${styles.board} ${s.board}`}>
          <SoupHud state={fresh} todays={false} streak={0} />
          <SoupScene state={fresh} sign={undefined} />
          <div className={s.table}>
            <div className={s.tableIn}>
              <div className={s.potSlot}>
                <div className={`${s.pot} ${s.potBlank}`}>
                  <div className={s.flames} />
                  <div className={s.broth} />
                </div>
              </div>
              <ol className={s.clues}>
                {Array.from({ length: CLUE_BLOCKS }, (_, i) => (
                  <li key={i} className={`${s.clue} ${s.clueBlank}`} />
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </Skeleton>
  );
}
