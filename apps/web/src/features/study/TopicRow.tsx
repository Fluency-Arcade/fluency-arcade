"use client";

import { useTranslations } from "next-intl";
import { type KeyboardEvent, useId } from "react";

import { Select } from "../../components/ui/Select";
import { Row, type RowProps } from "./BoardRows";
import type { useStudyBoard } from "./useStudyBoard";

import b from "./board.module.css";

/** The keys the menu takes from the board while it has focus: ←/→ step it, ↑/↓ move the cursor. */
const KEYS: Partial<Record<string, { axis: "row" | "value"; delta: 1 | -1 }>> =
  {
    ArrowLeft: { axis: "value", delta: -1 },
    ArrowRight: { axis: "value", delta: 1 },
    ArrowUp: { axis: "row", delta: -1 },
    ArrowDown: { axis: "row", delta: 1 },
  };

/**
 * TOPIC (#1245): a native menu, as the arcade's SETTINGS has it, of ALL
 * and the topics the pack offers. Focused, it keeps the board's keys (a
 * closed native menu would take ↑/↓ itself); disabled while locked. None
 * in a pack with no topics.
 */
export function TopicRow({
  board,
  onStep,
  ...row
}: Omit<RowProps, "label"> & {
  board: ReturnType<typeof useStudyBoard>;
  onStep: (delta: 1 | -1) => void;
}) {
  const t = useTranslations();
  const { topicValues: values, topic: value } = board;
  const label = t("study.board.topic");
  const labelId = useId();
  const onKeyDown = (e: KeyboardEvent<HTMLSelectElement>) => {
    const key = KEYS[e.key];

    if (!key) {
      return;
    }

    e.preventDefault();

    if (key.axis === "row") {
      board.moveRow(key.delta);
    } else {
      onStep(key.delta);
    }
  };

  if (!board.open.row("topic")) {
    return null;
  }

  return (
    <Row
      {...row}
      labelId={labelId}
      label={
        <span id={labelId} className={b.label}>
          {label}
        </span>
      }
    >
      <span className={b.menu}>
        <Select
          aria-labelledby={labelId}
          value={value}
          disabled={row.off}
          onKeyDown={onKeyDown}
          onChange={(e) => {
            const picked = values.find((v) => v === e.target.value);

            if (picked) {
              board.pickTopic(picked);
            }
          }}
        >
          {values.map((v) => (
            <option key={v} value={v}>
              {v === "all" ? t("topics.all") : t(`topics.names.${v}`)}
            </option>
          ))}
        </Select>
      </span>
    </Row>
  );
}
