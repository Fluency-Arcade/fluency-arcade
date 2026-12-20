import { askedScript } from "@fluency-arcade/core/features/level-check/levelCheck";
import { scriptGroups } from "@fluency-arcade/core/features/script/scriptLesson";
import {
  getPackShell,
  loadScriptLetters,
} from "@fluency-arcade/core/packs/index";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";

import { Skeleton } from "../../components/Skeleton";
import { shownPackId } from "../language/packCookie";
import { ScriptBarWords } from "./ScriptBarWords";

import n from "../../components/nav.module.css";
import u from "../../components/ui/ui.module.css";
import styles from "../duel/game.module.css";
import l from "../level-check/level.module.css";
import s from "./script.module.css";

/**
 * `/read`'s fallback while the chosen pack's cookie is read, in the
 * lesson's real classes: the bar with its real words (`ScriptBarWords`),
 * (the shared button classes, since `buttonClass` sits in a client module),
 * then group 1's MEET as the default pack's lesson lays it out (the shell
 * comes before the cookie, as every page shows the default pack until one
 * is chosen): the chart strip's cells, the heading and the tiles, flat.
 */
export async function ScriptLessonSkeleton() {
  const t = await getTranslations();

  const packId = shownPackId(null);
  const script = askedScript(getPackShell(packId));
  const letters = await loadScriptLetters(packId);
  const groups = scriptGroups(letters);
  const first = groups.at(0) ?? [];
  const skip = (
    <span className={`${u.button} ${u.outlined} ${l.skip} ${s.link}`}>
      {t("script.skip")}
    </span>
  );

  return (
    <div className={`${styles.page} ${n.menuScale}`}>
      <div className={`${n.screen} ${l.frame}`}>
        <Skeleton status={t("nav.loading")}>
          <header className={`${n.bar} ${l.bar}`}>
            <div className={n.barLead}>
              <span className={n.back} aria-hidden="true">
                &lt;<span className={n.backLabel}> {t("nav.back")}</span>
              </span>
            </div>
            {script ? (
              <ScriptBarWords
                script={script}
                group={0}
                of={groups.length}
                skip={skip}
              />
            ) : (
              <div className={n.barCorner}>{skip}</div>
            )}
          </header>
          <main className={s.main}>
            <ol className={s.strip}>
              {letters.map((letter) => (
                <li key={letter.letter} className={s.cell} />
              ))}
            </ol>
            <h2 className={s.heading}>
              {t("script.meet", { n: first.length })}
            </h2>
            <div
              className={s.tiles}
              style={{ "--count": first.length } as CSSProperties}
            >
              {first.map((letter) => (
                <span key={letter.letter} className={`${u.button} ${s.tile}`} />
              ))}
            </div>
            <span
              className={`${u.button} ${u.primary} ${s.practise} ${s.link}`}
            >
              {t("script.practise")}
            </span>
          </main>
        </Skeleton>
      </div>
    </div>
  );
}
