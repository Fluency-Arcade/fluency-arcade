"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useEffectEvent, useState } from "react";

import { keyOwnedElsewhere, numberKey } from "@/lib/keys";

import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import type { Chip, ChipIcon } from "./useChips";

import c from "./chips.module.css";

const ICON = {
  bars: c.iconBars,
  text: c.iconText,
  book: c.iconBook,
  swap: c.iconSwap,
  pick: c.iconPick,
  say: c.iconSay,
} satisfies Record<ChipIcon, string>;

/**
 * A game's settings on its ready screen (#823, round 64 look E, boards
 * Ar64E*): under START, one chip per setting showing its value and dots
 * for where it sits, which a tap or its number key (1, 2, 3) steps on,
 * then ? for HOW TO PLAY (`howTo`, in a Dialog), and a line saying so.
 * A game with nothing to set would have only ?.
 */
export function ReadyChips({
  chips,
  howTo,
}: {
  chips: readonly Chip[];
  howTo: ReactNode;
}) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const stepFromEffect = useEffectEvent((n: number) => {
    chips[n - 1]?.onStep();
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = numberKey(e, chips.length);

      if (n === undefined || keyOwnedElsewhere(e)) {
        return;
      }

      e.preventDefault();
      stepFromEffect(n);
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [chips.length]);

  return (
    <>
      <div className={c.chips} role="group" aria-label={t("readyChips.label")}>
        {chips.map((chip) => (
          <Button
            key={chip.label}
            className={c.chip}
            aria-label={t("readyChips.chipAria", {
              label: chip.label,
              value: chip.value,
            })}
            onClick={chip.onStep}
          >
            <i className={`${c.icon} ${ICON[chip.icon]}`} aria-hidden="true" />
            <span className={c.value}>
              {chip.value}
              <span className={c.dots} aria-hidden="true">
                {Array.from({ length: chip.of }, (_, i) => (
                  <b key={i} className={i === chip.at ? c.on : undefined} />
                ))}
              </span>
            </span>
          </Button>
        ))}
        <Button
          className={`${c.chip} ${c.help}`}
          aria-label={t("readyChips.howToAria")}
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <i className={`${c.icon} ${c.iconHelp}`} aria-hidden="true" />
        </Button>
      </div>
      <span className={`${c.hint} ${chips.length > 0 ? "" : c.keysOnly}`}>
        <span className={c.keysHint}>
          {chips.length > 0
            ? t("readyChips.hint", { n: chips.length })
            : t("pressEnter")}
        </span>
        {chips.length > 0 && (
          <span className={c.touchHint}>{t("readyChips.hintTouch")}</span>
        )}
      </span>
      {open && (
        <Dialog
          title={t("title.howTo")}
          closeLabel={t("title.close")}
          onClose={() => setOpen(false)}
          className={c.howToDialog}
        >
          {howTo}
        </Dialog>
      )}
    </>
  );
}
