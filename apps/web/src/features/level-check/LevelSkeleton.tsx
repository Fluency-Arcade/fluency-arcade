import {
  type AskedScript,
  askedScript,
  FIRST_SCRIPT,
  FIRST_WHERE,
  SCRIPT_ANSWERS,
  type ScriptAnswer,
  stepCount,
  WHERE_ANSWERS,
  type WhereAnswer,
} from "@fluency-arcade/core/features/level-check/levelCheck";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { getTranslations } from "next-intl/server";

import { packVars } from "../../components/packVars";
import { Bar, Skeleton } from "../../components/Skeleton";
import { ScriptBars } from "./ScriptBars";

import n from "../../components/nav.module.css";
import styles from "../duel/game.module.css";
import l from "./level.module.css";

/** The WHERE ARE YOU? tiles, as the level check's first screen lists them. */
const TILES = Object.keys(WHERE_ANSWERS) as WhereAnswer[];

/** The CAN YOU READ …? tiles, as its step lists them. */
const SCRIPT_TILES = Object.keys(SCRIPT_ANSWERS) as ScriptAnswer[];

/**
 * `/level`'s fallback: the level check's bar with STEP 1, and its first
 * screen in their real classes. Before the pack is known (`pack` null), and
 * on a latin-script pack, that is WHERE ARE YOU?, its heading flat and A FEW
 * BASICS picked as at first; on a pack `askedScript` names, CAN YOU READ …?
 * with YES picked (#790).
 */
export async function LevelSkeleton({ pack }: { pack: PackShell | null }) {
  const t = await getTranslations();

  const script = pack && askedScript(pack);
  const of = stepCount(script != null);

  return (
    <div
      className={`${styles.page} ${n.menuScale}`}
      style={pack ? packVars(pack) : undefined}
    >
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
                <span className={l.wide}>
                  {t("levelCheck.step", { n: 1, of })}
                </span>
                <span className={l.narrow}>
                  {t("levelCheck.stepShort", { n: 1, of })}
                </span>
              </span>
            </div>
          </header>
          <main className={l.main}>
            {pack && script ? (
              <ScriptTiles pack={pack} script={script} />
            ) : (
              <WhereTiles />
            )}
            <span className={`${l.go} ${l.goSkeleton}`}>
              {t("levelCheck.continue")}
            </span>
          </main>
        </Skeleton>
      </div>
    </div>
  );
}

/** WHERE ARE YOU?'s heading, flat, and its tiles with their signal bars. */
async function WhereTiles() {
  const t = await getTranslations();

  return (
    <>
      <h2 className={l.heading}>
        <Bar width={24} dim />
      </h2>
      <div className={l.whereTiles}>
        {TILES.map((w, i) => (
          <span
            key={w}
            className={l.whereTile}
            data-state={w === FIRST_WHERE ? "on" : "off"}
          >
            <span className={l.bars}>
              {TILES.map((b, k) => (
                <span key={b} className={`${l.bar} ${k <= i ? l.barOn : ""}`} />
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
    </>
  );
}

/** CAN YOU READ …?'s heading and its YES and NOT YET tiles. */
async function ScriptTiles({
  pack,
  script,
}: {
  pack: PackShell;
  script: AskedScript;
}) {
  const t = await getTranslations();

  const { target } = pack.meta;

  return (
    <>
      <h2 className={l.heading}>{t(`levelCheck.script.${script}.heading`)}</h2>
      <div className={l.whereTiles}>
        {SCRIPT_TILES.map((a) => (
          <span
            key={a}
            className={l.whereTile}
            data-state={a === FIRST_SCRIPT ? "on" : "off"}
          >
            <ScriptBars answer={a} />
            <span className={l.whereName}>
              {t(`levelCheck.scriptAnswers.${a}.name`)}
            </span>
            <span className={l.whereLine}>
              {t.rich(`levelCheck.scriptAnswers.${a}.line`, {
                sample: t(`levelCheck.script.${script}.sample`),
                lang: (chunks) => (
                  <span lang={target.code} dir={target.dir}>
                    {chunks}
                  </span>
                ),
              })}
            </span>
          </span>
        ))}
      </div>
    </>
  );
}
