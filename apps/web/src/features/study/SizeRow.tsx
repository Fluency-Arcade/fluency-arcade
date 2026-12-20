"use client";

import { sizeMax } from "@fluency-arcade/core/features/study/studyOptions";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { Row, type RowProps } from "./BoardRows";

import b from "./board.module.css";

/**
 * SIZE: a slider from `min` to the deck's count (up to `sizeMax`), and
 * "10 / 12" beside it. ↑/↓ on it move the cursor, as on every row, instead
 * of the size, and Enter calls `onStart`, the board's one guarded start.
 * Null `count` while the deck is unknown (a guest, a failed read, the
 * skeleton): the slider is off and the total reads "–".
 */
export function SizeRow({
  size,
  min,
  count,
  onSize,
  onRowKey,
  onStart,
  ...row
}: RowProps & {
  size: number;
  min: number;
  count: number | null;
  onSize: (n: number) => void;
  onRowKey: (delta: 1 | -1) => void;
  onStart: () => void;
}) {
  const t = useTranslations();
  const id = useId();
  const max = count === null ? size : Math.max(sizeMax(count), 1);
  const low = Math.min(min, max);
  // One size only (a 5-word deck as a drill): the thumb sits at the right
  // end, as all of them, and the slider is off.
  const single = low >= max;
  const off = row.off || count === null || count === 0 || single;

  return (
    <Row
      {...row}
      labelId={`${id}-label`}
      label={
        <label id={`${id}-label`} htmlFor={id} className={b.label}>
          {row.label}
        </label>
      }
    >
      <div className={b.size}>
        <span className={b.sliderField} data-focus-field>
          <input
            id={id}
            type="range"
            className={b.slider}
            min={single ? max - 1 : low}
            max={max}
            value={size}
            aria-disabled={off}
            aria-valuetext={
              count === null
                ? String(size)
                : t("study.count", { n: size, total: count })
            }
            onChange={(e) => {
              if (!off) {
                onSize(e.target.valueAsNumber);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                onRowKey(e.key === "ArrowUp" ? -1 : 1);
              } else if (e.key === "Enter") {
                e.preventDefault();
                onStart();
              }
            }}
          />
        </span>
        <span className={b.sizeValue} aria-hidden="true">
          {size}
          <span className={b.sizeOf}>/ {count ?? "–"}</span>
        </span>
      </div>
    </Row>
  );
}
