"use client";

import { useTranslations } from "next-intl";
import {
  type KeyboardEvent as KeyEvent,
  useEffect,
  useEffectEvent,
} from "react";

import { numberKey } from "@/lib/keys";

import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { Select } from "../../components/ui/Select";
import { ToggleGroup } from "../../components/ui/ToggleGroup";
import type { ChipIcon, GameSetting } from "./useChips";

import c from "./chips.module.css";

const ICON = {
  text: c.iconText,
  book: c.iconBook,
  swap: c.iconSwap,
  pick: c.iconPick,
  say: c.iconSay,
  tag: c.iconTag,
} satisfies Record<ChipIcon, string>;

/**
 * An arcade game's SETTINGS pop-up (#859, boards Rd65ASheet*): one row per
 * setting, every value in place and the chosen one gold. A value that
 * doesn't apply now stays, greyed, so the pop-up keeps its height.
 * Settings apply as they are chosen; the number keys step the rows, ← → pick in a row,
 * Escape or DONE closes. TOPIC (#593) is a native menu in the row's place.
 */
export function SettingsDialog({
  settings,
  onClose,
}: {
  settings: readonly GameSetting[];
  onClose: () => void;
}) {
  const t = useTranslations();
  const stepFromEffect = useEffectEvent((n: number) => {
    settings[n - 1]?.step();
  });

  // The rows' number keys, wherever focus is in the pop-up (the ready
  // screen's own keys leave a dialog's keys alone).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = numberKey(e, settings.length);

      if (n === undefined) {
        return;
      }

      e.preventDefault();
      stepFromEffect(n);
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [settings.length]);

  return (
    <Dialog
      title={t("readyChips.settings")}
      closeLabel={t("title.close")}
      onClose={onClose}
      className={c.settingsDialog}
    >
      <div className={c.settingsBody}>
        {settings.map((setting) => (
          <div
            key={setting.label}
            className={`${c.settingRow} ${setting.grey ? c.grey : ""}`}
          >
            <span className={c.settingName}>
              <i
                className={`${c.icon} ${ICON[setting.icon]}`}
                aria-hidden="true"
              />
              {setting.label}
            </span>
            {setting.menu ? (
              <SettingMenu setting={setting} />
            ) : (
              <ToggleGroup
                label={setting.label}
                options={setting.options.map((o) => o.id)}
                value={setting.value}
                onValueChange={setting.pick}
                className={c.settingValues}
                optionClassName={() => c.settingValue}
                isDisabled={(id) =>
                  setting.options.find((o) => o.id === id)?.off ?? true
                }
                renderOption={(_, i) => setting.options[i]?.name}
              />
            )}
          </div>
        ))}
        <div className={c.settingsFoot}>
          <small className={c.settingsKeys}>
            {t("readyChips.keys", { n: settings.length })}
          </small>
          <Button variant="primary" className={c.done} onClick={onClose}>
            {t("readyChips.done")}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

/** ← and → move a menu by this many values, as they pick in the other rows. */
const ARROW_STEP: Partial<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
};

/**
 * A setting picked from a native menu (TOPIC), disabled while greyed. ← →
 * pick the value before or after, as in the other rows; a closed native
 * menu leaves those keys alone.
 */
function SettingMenu({ setting }: { setting: GameSetting }) {
  const open = setting.options.filter((o) => !o.off);
  const grouped = new Set(setting.groups?.flatMap((g) => g.ids));
  const option = (o: GameSetting["options"][number]) => (
    <option key={o.id} value={o.id} disabled={o.off}>
      {o.name}
    </option>
  );
  const onKeyDown = (e: KeyEvent<HTMLSelectElement>) => {
    const step = ARROW_STEP[e.key];
    const at = open.findIndex((o) => o.id === setting.value);
    const next = step === undefined ? undefined : open[at + step];

    if (step === undefined) {
      return;
    }

    e.preventDefault();

    if (next) {
      setting.pick(next.id);
    }
  };

  return (
    <Select
      aria-label={setting.label}
      value={setting.value}
      disabled={setting.grey}
      onKeyDown={onKeyDown}
      onChange={(e) => {
        setting.pick(e.target.value);
      }}
    >
      {setting.options.filter((o) => !grouped.has(o.id)).map(option)}
      {setting.groups?.map((g) => (
        <optgroup key={g.label} label={g.label}>
          {setting.options.filter((o) => g.ids.includes(o.id)).map(option)}
        </optgroup>
      ))}
    </Select>
  );
}
