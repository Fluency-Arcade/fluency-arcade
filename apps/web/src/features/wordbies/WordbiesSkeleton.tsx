import { initialWordbies } from "@fluency-arcade/core/features/wordbies/wordbies";

import type { Translator } from "@/i18n/translator";

import { ChevronIcon } from "../../components/icons/ChevronIcon";
import { SpeakerIcon } from "../../components/icons/SpeakerIcon";
import { Skeleton } from "../../components/Skeleton";
import { NamePlate } from "../duel/NamePlate";
import { WordbiesHud } from "./WordbiesHud";
import { WordbiesScene } from "./WordbiesScene";

import n from "../../components/nav.module.css";
import u from "../../components/ui/ui.module.css";
import e from "../duel/enterButton.module.css";
import styles from "../duel/game.module.css";
import w from "./wordbies.module.css";

/**
 * A Wordbies run's frame while its page loads, in `Wordbies`' classes: the
 * bar (BACK and the sound button), and the board with its name plate, the
 * run's own HUD and graveyard as a fresh run shows them (`initialWordbies`),
 * and the answer strip with an empty field and ENTER. Only START, which
 * waits on the pack's words, is missing.
 */
export function WordbiesSkeleton({ t }: { t: Translator }) {
  const fresh = initialWordbies();

  return (
    <Skeleton status={t("nav.loading")}>
      <div className={`${styles.screen} ${styles.arcadeScreen} ${w.screen}`}>
        <div className={styles.modeBar}>
          <span className={`${u.button} ${styles.modeButton}`}>
            <ChevronIcon className={styles.backChevron} />
            {t("nav.back")}
          </span>
          <span
            className={`${u.button} ${u.icon} ${n.soundButton} ${styles.modeSound}`}
          >
            <SpeakerIcon on className={n.soundIcon} />
          </span>
        </div>
        <div className={`${styles.board} ${w.board}`}>
          <NamePlate name={t("wordbies.name")} />
          <WordbiesHud state={fresh} />
          <WordbiesScene state={fresh} label={t("wordbies.sceneAria")} />
          <div className={`${styles.controlStrip} ${w.strip}`}>
            <div className={w.typeRow}>
              <span
                data-focus-field
                className={`${styles.answerField} ${w.field}`}
              >
                <input
                  className={`${u.textInput} ${styles.answerInput}`}
                  disabled
                />
              </span>
              <button
                type="button"
                className={`${u.button} ${u.outlined} ${e.enterKey}`}
                disabled
              >
                {t("wordbies.enterKey")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Skeleton>
  );
}
