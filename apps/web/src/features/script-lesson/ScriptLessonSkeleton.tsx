import { getTranslations } from "next-intl/server";

import { Bar, Skeleton } from "../../components/Skeleton";

import n from "../../components/nav.module.css";
import styles from "../duel/game.module.css";
import l from "../level-check/level.module.css";

/**
 * `/read`'s fallback while the chosen pack's cookie is read: the lesson's bar
 * in its real classes, with the script's name and the group flat, over
 * MEET's heading flat and PRACTISE.
 */
export async function ScriptLessonSkeleton() {
  const t = await getTranslations();

  return (
    <div className={`${styles.page} ${n.menuScale}`}>
      <div className={`${n.screen} ${l.frame}`}>
        <Skeleton status={t("script.loading")}>
          <header className={`${n.bar} ${l.bar}`}>
            <div className={n.barLead}>
              <span className={n.back} aria-hidden="true">
                &lt;<span className={n.backLabel}> {t("nav.back")}</span>
              </span>
            </div>
            <h1 className={`${n.areaTitle} ${l.strip}`}>
              <Bar width={12} />
            </h1>
            <div className={n.barCorner}>
              <span className={l.stepText}>
                <Bar width={10} dim />
              </span>
              <span className={`${l.skip} ${l.goSkeleton}`}>
                {t("script.skip")}
              </span>
            </div>
          </header>
          <main className={l.main}>
            <h2 className={l.heading}>
              <Bar width={16} dim />
            </h2>
            <span className={`${l.go} ${l.goSkeleton}`}>
              {t("script.practise")}
            </span>
          </main>
        </Skeleton>
      </div>
    </div>
  );
}
