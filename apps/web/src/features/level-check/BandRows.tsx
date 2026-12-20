"use client";

import type {
  Band,
  BandResult,
} from "@fluency-arcade/core/features/level-check/levelCheck";
import { useTranslations } from "next-intl";

import l from "./level.module.css";

const BANDS: readonly Band[] = [1, 2, 3];

/** A row's dot and status: passed, the band at the player's level, checked but not passed, or not checked. */
type Status = "passed" | "here" | "failed" | "unchecked";

const DOT: Record<Status, string> = {
  passed: l.dotPassed,
  here: l.dotHere,
  failed: l.dotUnchecked,
  unchecked: l.dotUnchecked,
};

function statusOf(band: Band, level: number, result: BandResult | undefined) {
  if (result && band <= level) {
    return "passed";
  }

  if (band === level + 1) {
    return "here";
  }

  return result ? "failed" : "unchecked";
}

/** A text of a result's row: one, or a longer one and a phone's shorter one. */
type RowText = string | { wide: string; narrow: string };

function Texts({ text }: { text: RowText }) {
  return typeof text === "string" ? (
    text
  ) : (
    <>
      <span className={l.wide}>{text.wide}</span>
      <span className={l.narrow}>{text.narrow}</span>
    </>
  );
}

/** One row of a result's list (board Lv59BDesk): its dot, its name and its score. */
export function ResultRow({
  dot,
  name,
  stat,
  muted = false,
}: {
  dot: string;
  name: RowText;
  stat: RowText;
  /** A score set back, as a band not checked. */
  muted?: boolean;
}) {
  return (
    <li className={l.bandRow}>
      <span className={`${l.dot} ${dot}`} aria-hidden="true" />
      <span className={l.bandName}>
        <Texts text={name} />
      </span>
      <span className={`${l.bandStat} ${muted ? l.bandStatMuted : ""}`}>
        <Texts text={stat} />
      </span>
    </li>
  );
}

/** The quick check's row of a result's list: its words right, of how many asked. */
export function QuickRow({ quick }: { quick: { right: number; of: number } }) {
  const t = useTranslations();

  const counts = { n: quick.right, of: quick.of };

  return (
    <ResultRow
      dot={l.dotPassed}
      name={t("levelCheck.quickHeading")}
      stat={{
        wide: t("levelCheck.quickRight", counts),
        narrow: t("levelCheck.quickRightShort", counts),
      }}
    />
  );
}

/**
 * The result's list (board Lv59BDesk): each band, passed, at your level or
 * not checked, with the real words tapped, and the quick check's score;
 * shorter words on a phone.
 */
export function BandRows({
  checked,
  level,
  quick,
}: {
  checked: readonly BandResult[];
  level: number;
  quick: { right: number; of: number } | null;
}) {
  const t = useTranslations();

  const statText = (
    status: Status,
    r: BandResult | undefined,
    short: boolean,
  ) => {
    const counts = { n: r?.known.length ?? 0, of: r?.real ?? 0 };

    switch (status) {
      case "passed":
        return t(
          short ? "levelCheck.passedShort" : "levelCheck.passed",
          counts,
        );
      case "here":
        return r
          ? t(
              short ? "levelCheck.yourLevelShort" : "levelCheck.yourLevel",
              counts,
            )
          : t("levelCheck.yourLevelUnchecked");
      case "failed":
        return t("levelCheck.notPassed", counts);
      case "unchecked":
        return t("levelCheck.notChecked");
    }
  };

  return (
    <ul className={l.bandRows}>
      {BANDS.map((band) => {
        const r = checked.find((b) => b.band === band);
        const status = statusOf(band, level, r);

        return (
          <ResultRow
            key={band}
            dot={DOT[status]}
            name={{
              wide: t(`levelCheck.bands.${band}`),
              narrow: t(`levelCheck.bandsShort.${band}`),
            }}
            stat={{
              wide: statText(status, r, false),
              narrow: statText(status, r, true),
            }}
            muted={status === "unchecked"}
          />
        );
      })}
      {quick && <QuickRow quick={quick} />}
    </ul>
  );
}
