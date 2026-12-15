import {
  WHERE_ANSWERS,
  type WhereAnswer,
} from "@fluency-arcade/core/features/level-check/levelCheck";
import { getTranslations } from "next-intl/server";

import { Bar, Skeleton } from "../../components/Skeleton";

import n from "../../components/nav.module.css";
import styles from "../duel/game.module.css";
import l from "./level.module.css";

/** The WHERE ARE YOU? tiles, as the level check's first screen lists them. */
const TILES = Object.keys(WHERE_ANSWERS) as WhereAnswer[];

/** The tile picked at first, as `WhereStep` does. */
const PICKED: WhereAnswer = "basics";

/**
 * `/level`'s fallback: the level check's bar with STEP 1 OF 3, and its first
 * screen in their real classes, the heading flat until the pack is known and
 * the tiles with their signal bars, A FEW BASICS picked as at first.
 */
export async function LevelSkeleton() {
  const t = await getTranslations();

  return (
    <div className={`${styles.page} ${n.menuScale}`}>
      <div className={`${n.screen} ${l.frame}`}>
        <Skeleton status={t("levelCheck.loading")}>
          <header className={`${n.bar} ${l.bar}`}>
            <div className={n.barLead}>
              <span className={n.back} aria-hidden="true">
                &lt;<span className={n.backLabel}> {t("nav.back")}</span>
              </span>
            </div>
            <h1 className={`${n.areaTitle} ${l.strip}`}>
              {t("levelCheck.title")}
            </h1>
            <div className={n.barCorner}>
              <span className={l.stepText}>
                <span className={l.wide}>{t("levelCheck.step", { n: 1 })}</span>
                <span className={l.narrow}>
                  {t("levelCheck.stepShort", { n: 1 })}
                </span>
              </span>
            </div>
          </header>
          <main className={l.main}>
            <h2 className={l.heading}>
              <Bar width={24} dim />
            </h2>
            <div className={l.whereTiles}>
              {TILES.map((w, i) => (
                <span
                  key={w}
                  className={l.whereTile}
                  data-state={w === PICKED ? "on" : "off"}
                >
                  <span className={l.bars}>
                    {TILES.map((b, k) => (
                      <span
                        key={b}
                        className={`${l.bar} ${k <= i ? l.barOn : ""}`}
                      />
                    ))}
                  </span>
                  <span className={l.whereName}>
                    {t(`levelCheck.where.${w}.name`)}
                  </span>
                  <span className={l.whereLine}>
                    {t(`levelCheck.where.${w}.line`)}
                  </span>
                </span>
              ))}
            </div>
            <span className={`${l.go} ${l.goSkeleton}`}>
              {t("levelCheck.continue")}
            </span>
          </main>
        </Skeleton>
      </div>
    </div>
  );
}
