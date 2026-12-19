"use client";

import type { LevelCheckState } from "@fluency-arcade/core/features/level-check/levelCheck";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { Button } from "../../components/ui/Button";

import l from "./level.module.css";

/** The tick on a tapped tile (board Lv59Kit), on a 6 × 5 pixel grid. */
function Tick() {
  return (
    <svg
      className={l.tick}
      viewBox="0 0 6 5"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M5 0h1v1h-1zM4 1h1v1h-1zM3 2h1v1h-1zM0 2h1v1h-1zM1 3h1v1h-1zM2 3h1v2h-1z"
      />
    </svg>
  );
}

/**
 * A word band (board Lv59BDesk, second screen): 15 tiles of the band's tier
 * and made-up words, five columns on a desktop and three on a phone, each a
 * toggle button tapped as known; the count tapped beside NEXT.
 */
export function BandStep({
  pack,
  state,
  onToggle,
  onNext,
}: {
  pack: LanguagePack;
  state: Extract<LevelCheckState, { step: "band" }>;
  onToggle: (id: string) => void;
  onNext: () => void;
}) {
  const t = useTranslations();

  const { target } = pack.meta;
  const headingId = useId();

  return (
    <section
      className={`${l.panel} ${l.gridPanel}`}
      aria-labelledby={headingId}
    >
      <span className={l.panelHead}>
        <h2 id={headingId} className={l.heading}>
          {t("levelCheck.bandHeading")}
        </h2>
        <span className={l.label}>{t(`levelCheck.bands.${state.band}`)}</span>
      </span>
      <p className={l.line}>{t("levelCheck.bandLine")}</p>
      <div
        role="group"
        aria-label={t("levelCheck.bandWords", { n: state.band })}
        className={l.bandGrid}
      >
        {state.tiles.map((tile, i) => {
          const on = state.tapped.includes(tile.id);

          return (
            <Button
              key={tile.id}
              className={`${l.bandTile} ${on ? l.bandTileOn : ""}`}
              aria-pressed={on}
              lang={target.code}
              dir={target.dir}
              // eslint-disable-next-line jsx-a11y/no-autofocus -- focus moves to each new band's first tile, as it does to each new prompt (docs/standards/ui-and-accessibility.md section 6).
              autoFocus={i === 0}
              onClick={() => onToggle(tile.id)}
            >
              {tile.text}
              {on && <Tick />}
            </Button>
          );
        })}
      </div>
      <span className={l.panelFoot}>
        <span className={l.count}>
          {t("levelCheck.tapped", { n: state.tapped.length })}
        </span>
        <Button variant="primary" className={l.go} onClick={onNext}>
          {t("levelCheck.next")}
        </Button>
      </span>
    </section>
  );
}
