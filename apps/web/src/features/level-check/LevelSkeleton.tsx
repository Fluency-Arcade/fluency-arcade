import { getTranslations } from "next-intl/server";

import { Bar, Skeleton } from "../../components/Skeleton";

import n from "../../components/nav.module.css";
import styles from "../duel/game.module.css";
import l from "./level.module.css";

/** The four WHERE ARE YOU? tiles, while the pack and the account are read. */
const TILES = ["brandNew", "basics", "chats", "advanced"] as const;

/**
 * `/level`'s fallback: the level check's bar and its first screen in their
 * real classes, the heading and tiles flat until the pack is known.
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
          </header>
          <main className={l.main}>
            <h2 className={l.heading}>
              <Bar width={24} dim />
            </h2>
            <div className={l.whereTiles}>
              {TILES.map((w) => (
                <span key={w} className={l.whereTile}>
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
