"use client";

import {
  type ArcadeGame,
  isSpoken,
} from "@fluency-arcade/core/features/arcade/arcadeGames";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useEffectEvent, useState } from "react";

import { keyOwnedElsewhere, numberKey } from "@/lib/keys";

import { HeadphonesIcon } from "../../components/icons/HeadphonesIcon";
import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { KeyTag } from "../duel/ReadyStart";
import { SettingsDialog } from "./SettingsDialog";
import type { DifficultyChip, GameSetting } from "./useChips";

import c from "./chips.module.css";

/** SETTINGS' key: key 1 steps the difficulty. */
const SETTINGS_KEY = 2;

/** SETTINGS, key 2, which opens the pop-up. */
function SettingsChip({ onOpen }: { onOpen: () => void }) {
  const t = useTranslations();

  return (
    <Button
      className={c.chip}
      aria-haspopup="dialog"
      aria-keyshortcuts={String(SETTINGS_KEY)}
      onClick={onOpen}
    >
      <KeyTag name={String(SETTINGS_KEY)} />
      <i className={`${c.icon} ${c.iconSettings}`} aria-hidden="true" />
      <span className={c.value}>{t("readyChips.settings")}</span>
    </Button>
  );
}

/**
 * A game's row under START (#859, round 65 option A, boards Rd65AU*): the
 * difficulty chip (key 1), which a tap steps, SETTINGS (the next key), which
 * opens the game's other settings in a pop-up (none for a game with none
 * now, as Avalanche run in a course without sentence topics), and ? for HOW TO PLAY
 * (`howTo`), then a spoken game's headphones mark (#1036), and out of
 * the row's flow what a Learn page chose to play (`chosen`, Avalanche
 * run's grammar point, #1031). Nothing in the
 * row changes size as the settings change: the difficulty chip is as wide
 * as its widest value.
 */
export function ReadyChips({
  game,
  difficulty,
  settings,
  howTo,
  chosen,
}: {
  game: ArcadeGame;
  difficulty: DifficultyChip;
  settings: readonly GameSetting[];
  howTo: ReactNode;
  chosen?: ReactNode;
}) {
  const t = useTranslations();
  const [open, setOpen] = useState<"settings" | "howTo" | null>(null);
  const keyFromEffect = useEffectEvent((n: number) => {
    if (n === SETTINGS_KEY) {
      if (settings.length > 0) {
        setOpen("settings");
      }
    } else {
      difficulty.onStep();
    }
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = numberKey(e, SETTINGS_KEY);

      if (n === undefined || keyOwnedElsewhere(e)) {
        return;
      }

      e.preventDefault();
      keyFromEffect(n);
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <div className={c.chips} role="group" aria-label={t("readyChips.label")}>
        <Difficulty chip={difficulty} />
        {settings.length > 0 && (
          <SettingsChip onOpen={() => setOpen("settings")} />
        )}
        <Button
          className={`${c.chip} ${c.help}`}
          aria-label={t("readyChips.howToAria")}
          aria-haspopup="dialog"
          onClick={() => setOpen("howTo")}
        >
          <i className={`${c.icon} ${c.iconHelp}`} aria-hidden="true" />
        </Button>
        {isSpoken(game) && (
          <HeadphonesIcon
            label={t("arcadePage.needsSound")}
            className={c.spoken}
          />
        )}
        {chosen}
      </div>
      {open === "settings" && (
        <SettingsDialog settings={settings} onClose={() => setOpen(null)} />
      )}
      {open === "howTo" && (
        <Dialog
          title={t("title.howTo")}
          closeLabel={t("title.close")}
          onClose={() => setOpen(null)}
          className={c.howToDialog}
        >
          {howTo}
        </Dialog>
      )}
    </>
  );
}

/**
 * The difficulty chip: every value in one grid cell, only the chosen one
 * visible, so the chip keeps the widest one's width (CSS only), with dots
 * for where it sits.
 */
function Difficulty({ chip }: { chip: DifficultyChip }) {
  const t = useTranslations();

  return (
    <Button
      className={c.chip}
      aria-label={t("readyChips.chipAria", {
        label: chip.label,
        value: chip.names[chip.at] ?? "",
      })}
      aria-keyshortcuts="1"
      onClick={chip.onStep}
    >
      <KeyTag name="1" />
      <i className={`${c.icon} ${c.iconBars}`} aria-hidden="true" />
      <span className={c.value}>
        <span className={c.stack}>
          {chip.names.map((name, i) => (
            <span key={name} className={i === chip.at ? undefined : c.off}>
              {name}
            </span>
          ))}
        </span>
        <span className={c.dots} aria-hidden="true">
          {chip.names.map((name, i) => (
            <b key={name} className={i === chip.at ? c.on : undefined} />
          ))}
        </span>
      </span>
    </Button>
  );
}
