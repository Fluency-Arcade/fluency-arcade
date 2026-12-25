"use client";

import type { SoupState } from "@fluency-arcade/core/features/letter-soup/soupRun";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import styles from "../duel/game.module.css";
import s from "./letterSoup.module.css";

/**
 * The band between two bowls (#1290): BOWL n with the pack's stage-clear
 * phrase, or TIME UP. It hangs on the stall's wall; a screen too short for
 * the stall shows the one along the pot's top rim instead (`rim`), over the
 * flames, which count nothing while a band is up. The styles show one of
 * the two, so one is read out.
 */
export function SoupBand({
  state,
  pack,
  rim = false,
}: {
  state: Pick<SoupState, "band" | "bowl" | "pots">;
  pack: PackShell;
  /** The pot's own band, for a screen without the stall. */
  rim?: boolean;
}) {
  const t = useTranslations();

  const { band, bowl, pots } = state;
  const { target } = pack.meta;

  return (
    <div
      className={rim ? s.rimSlot : s.bandSlot}
      role="status"
      aria-live="polite"
    >
      {band && (
        <div
          key={`${pots}-${band.kind}`}
          className={`${rim ? s.rimBand : s.band} ${band.kind === "cleared" ? styles.bandStage : styles.bandWrong}`}
        >
          <span className={rim ? s.rimLabel : styles.bandLabel}>
            {band.kind === "cleared"
              ? t("letterSoup.bowl", { n: bowl })
              : t("timeUp")}
          </span>
          {band.kind === "cleared" && (
            <span
              className={rim ? s.rimWord : `${styles.bandWord} ${s.bandWord}`}
              lang={target.code}
              dir={target.dir}
            >
              {pack.feedback.stageClear ?? pack.feedback.correct}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
