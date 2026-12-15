"use client";

import type { LevelCheckState } from "@fluency-arcade/core/features/level-check/levelCheck";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { EscapeBack } from "../../components/EscapeBack";
import { Button } from "../../components/ui/Button";
import type { LevelPlace } from "./LevelCheck";

import n from "../../components/nav.module.css";
import l from "./level.module.css";

/** Each step's number in STEP n OF 3; the result has none. */
const STEP_NUMBER = { where: 1, band: 2, quick: 3, result: null } as const;

/**
 * The level check's top bar (board Lv59Kit): BACK on a retake only, the
 * FIND YOUR LEVEL strip, the step, and SKIP on a first visit until the
 * result.
 */
export function LevelBar({
  step,
  place,
  onSkip,
}: {
  step: LevelCheckState["step"];
  place: LevelPlace;
  onSkip: () => void;
}) {
  const t = useTranslations();

  const number = STEP_NUMBER[step];

  return (
    <header className={`${n.bar} ${l.bar}`}>
      <div className={n.barLead}>
        {place === "retake" && (
          <>
            <EscapeBack href="/arcade" />
            <Link
              href="/arcade"
              className={n.back}
              aria-label={t("nav.backAria")}
            >
              &lt;<span className={n.backLabel}> {t("nav.back")}</span>
            </Link>
          </>
        )}
      </div>
      <h1 className={`${n.areaTitle} ${l.strip}`}>{t("levelCheck.title")}</h1>
      <div className={n.barCorner}>
        <span className={l.stepText}>
          {number === null ? (
            <span className={l.wide}>{t("levelCheck.done")}</span>
          ) : (
            <>
              <span className={l.wide}>
                {t("levelCheck.step", { n: number })}
              </span>
              <span className={l.narrow}>
                {t("levelCheck.stepShort", { n: number })}
              </span>
            </>
          )}
        </span>
        {place === "first" && number !== null && (
          <Button variant="outlined" className={l.skip} onClick={onSkip}>
            {t("levelCheck.skip")}
          </Button>
        )}
      </div>
    </header>
  );
}
