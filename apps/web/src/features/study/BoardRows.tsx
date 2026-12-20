"use client";

import { sizeMax } from "@fluency-arcade/core/features/study/studyOptions";
import { useTranslations } from "next-intl";
import { type ReactNode, useId } from "react";

import { Button } from "../../components/ui/Button";
import type { BoardRow } from "./useStudyBoard";

import b from "./board.module.css";

/** What every row of the options board shares: its row, label, whether the cursor is on it, and whether it is greyed or locked (a guest's). */
type RowProps = {
  row: BoardRow;
  label: string;
  current: boolean;
  /** Greyed: LEVEL off NEW WORDS. Locked rows look the same. */
  off: boolean;
  onCursor: () => void;
};

/**
 * A row's frame: its label, the ▶ cursor while it is the current row, and
 * the control; focusing or pressing anything in it puts the cursor there.
 */
function Row({
  row,
  label,
  labelId,
  current,
  off,
  onCursor,
  children,
}: Omit<RowProps, "label"> & {
  label: ReactNode;
  labelId: string;
  children: ReactNode;
}) {
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- The cursor follows focus and presses; the row's own controls are the real ones.
    <div
      className={`${b.row} ${current ? b.rowCurrent : ""} ${off ? b.rowGreyed : ""}`}
      data-row={row}
      aria-labelledby={labelId}
      role="group"
      // ↑/↓ put focus on the row, so Enter starts rather than pressing ▸.
      tabIndex={-1}
      onFocus={onCursor}
      onPointerDown={onCursor}
    >
      {label}
      {children}
    </div>
  );
}

/**
 * A cycling row (DECK, LEVEL, DIRECTION, TYPE): ◂ value ▸, a line under
 * the value where it has one, and the dot strip of where it sits in its
 * list. The arrows are aria-disabled while the row is off, so focus stays.
 */
export function CycleRow({
  value,
  line,
  missed = false,
  at,
  of,
  skipped,
  onStep,
  ...row
}: RowProps & {
  value: ReactNode;
  line?: ReactNode;
  /** LAST GAME's value shows in the rival's colour. */
  missed?: boolean;
  /** The value's place in its list, and the list's length. */
  at: number;
  of: number;
  /** Whether the value at a place is greyed, so ◂ ▸ skip it; its dot is hollow. */
  skipped?: (i: number) => boolean;
  onStep: (delta: 1 | -1) => void;
}) {
  const t = useTranslations();
  const labelId = useId();

  return (
    <Row
      {...row}
      labelId={labelId}
      label={
        <span id={labelId} className={b.label}>
          {row.label}
        </span>
      }
    >
      <div className={b.cycle}>
        <StepButton
          delta={-1}
          name={t("study.board.previous", { option: row.label })}
          off={row.off}
          onStep={onStep}
        />
        <div className={b.value} aria-live="polite">
          <span className={`${b.valueName} ${missed ? b.valueMissed : ""}`}>
            {value}
          </span>
          {line !== undefined && <span className={b.line}>{line}</span>}
          <span className={b.dots} aria-hidden="true">
            {Array.from({ length: of }, (_, i) => (
              <i
                key={i}
                className={`${b.dot} ${i === at ? b.dotOn : skipped?.(i) ? b.dotOff : ""}`}
              />
            ))}
          </span>
        </div>
        <StepButton
          delta={1}
          name={t("study.board.next", { option: row.label })}
          off={row.off}
          onStep={onStep}
        />
      </div>
    </Row>
  );
}

function StepButton({
  delta,
  name,
  off,
  onStep,
}: {
  delta: 1 | -1;
  name: string;
  off: boolean;
  onStep: (delta: 1 | -1) => void;
}) {
  return (
    <Button
      className={b.arrow}
      aria-label={name}
      aria-disabled={off}
      data-step={delta}
      onClick={() => {
        if (!off) {
          onStep(delta);
        }
      }}
    >
      <span
        className={`${b.arrowGlyph} ${delta < 0 ? b.arrowLeft : b.arrowRight}`}
        aria-hidden="true"
      />
    </Button>
  );
}

/**
 * SIZE: a slider from `min` to the deck's count (up to `sizeMax`), and
 * "10 / 12" beside it. ↑/↓ on it move the cursor, as on every row, instead
 * of the size, and Enter calls `onStart`, the board's one guarded start.
 * Null `count` while the deck is unknown: the slider is off.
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
  const off = row.off || count === null || count === 0;
  const total = count ?? size;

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
            min={Math.min(min, total)}
            max={Math.max(sizeMax(total), 1)}
            value={size}
            aria-disabled={off}
            aria-valuetext={t("study.count", { n: size, total })}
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
          <span className={b.sizeOf}>/ {total}</span>
        </span>
      </div>
    </Row>
  );
}
