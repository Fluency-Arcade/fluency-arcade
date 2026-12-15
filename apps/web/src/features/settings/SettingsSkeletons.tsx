import { DIFFICULTIES } from "@fluency-arcade/core/config/game";

import type { Translator } from "@/i18n/translator";

import tm from "../../components/title.module.css";
import u from "../../components/ui/ui.module.css";

/** `DifficultySwitch` in a page's skeleton: its three options and signal bars, none lit, as the player's choice isn't known yet. */
export function DifficultySkeleton({ t }: { t: Translator }) {
  return (
    <div className={`${u.toggleGroup} ${tm.difficultySwitch}`}>
      {DIFFICULTIES.map((d, level) => (
        <button
          key={d}
          type="button"
          className={`${u.toggleItem} ${tm.difficultyOption}`}
        >
          <span className={tm.difficultyBars}>
            {DIFFICULTIES.map((b, n) => (
              <span
                key={b}
                className={`${tm.difficultyBar} ${n <= level ? tm.difficultyBarOn : ""}`}
              />
            ))}
          </span>
          {t(`difficulty.names.${d}`)}
        </button>
      ))}
    </div>
  );
}
