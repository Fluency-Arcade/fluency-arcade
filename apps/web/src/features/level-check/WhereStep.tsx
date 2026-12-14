"use client";

import type { Band } from "@fluency-arcade/core/features/level-check/levelCheck";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "../../components/ui/Button";
import { ToggleGroup } from "../../components/ui/ToggleGroup";

import l from "./level.module.css";

/** The answers to WHERE ARE YOU?, each with the band its word check starts at (BRAND NEW: none, EASY at once). */
const WHERE = { brandNew: null, basics: 1, chats: 2, advanced: 3 } as const;

type Where = keyof typeof WHERE;
const ANSWERS = Object.keys(WHERE) as Where[];

/**
 * WHERE ARE YOU? (board Lv59BDesk, first screen): four tiles in a 2 × 2
 * radio group, A FEW BASICS picked at first so a quick CONTINUE still
 * checks, then CONTINUE.
 */
export function WhereStep({
  pack,
  busy,
  onContinue,
}: {
  pack: PackShell;
  busy: boolean;
  onContinue: (band: Band | null) => void;
}) {
  const t = useTranslations();

  const [where, setWhere] = useState<Where>("basics");
  const language = pack.meta.target.name.toUpperCase();

  return (
    <>
      <h2 className={l.heading}>
        {t("levelCheck.whereHeading", { language })}
      </h2>
      <ToggleGroup
        label={t("levelCheck.whereLabel", { language: pack.meta.target.name })}
        options={ANSWERS}
        value={where}
        onValueChange={setWhere}
        className={l.whereTiles}
        optionClassName={() => l.whereTile}
        renderOption={(w, i) => (
          <>
            <span className={l.bars} aria-hidden="true">
              {ANSWERS.map((b, n) => (
                <span key={b} className={`${l.bar} ${n <= i ? l.barOn : ""}`} />
              ))}
            </span>
            <span className={l.whereName}>
              {t(`levelCheck.where.${w}.name`)}
            </span>
            <span className={l.whereLine}>
              {t(`levelCheck.where.${w}.line`)}
            </span>
          </>
        )}
      />
      <Button
        variant="primary"
        className={l.go}
        aria-disabled={busy}
        onClick={() => onContinue(WHERE[where])}
      >
        {t("levelCheck.continue")}
      </Button>
    </>
  );
}
