import { isCount, isRecord } from "../../lib/jsonGuards.ts";
import { type Label, LABELS } from "../wordbook/itemLabel.ts";
import type { BreakdownRow, RowKey } from "./breakdown.ts";
import { isShare, seriesFromJson } from "./progressJson.ts";

const labelOf = (v: unknown): Label | null =>
  LABELS.find((l) => l === v) ?? null;

function weekFromJson(v: unknown): BreakdownRow["week"] | undefined {
  if (v === null) {
    return null;
  }

  return isRecord(v) &&
    isCount(v.solidChange) &&
    isShare(v.right) &&
    isShare(v.before)
    ? { solidChange: v.solidChange, right: v.right, before: v.before }
    : undefined;
}

function labelFromJson(v: unknown): BreakdownRow["label"] | undefined {
  if (v === null) {
    return null;
  }

  const now = isRecord(v) ? labelOf(v.now) : null;
  const was = isRecord(v) && v.was !== null ? labelOf(v.was) : null;

  return now && isRecord(v) && (v.was === null || was)
    ? { now, was }
    : undefined;
}

/** One row, read only when it is `key`'s; undefined when it doesn't read. */
function rowFromJson(v: unknown, key: RowKey): BreakdownRow | undefined {
  if (!isRecord(v) || v.by !== key.by || v.key !== key.key) {
    return undefined;
  }

  const series = v.series === null ? null : seriesFromJson(v.series);
  const week = weekFromJson(v.week);
  const label = labelFromJson(v.label);

  return (v.series !== null && !series) ||
    week === undefined ||
    label === undefined ||
    (v.words !== null && !isCount(v.words))
    ? undefined
    : { ...key, series, week, words: v.words, label };
}

/**
 * The breakdown route's answer (#1055): the web's `readBreakdown` rows for
 * the breakdown whose rows are `keys` (`rowKeys`), its days back as dates;
 * null when it doesn't read or its rows aren't those, in that order.
 */
export function breakdownFromJson(
  v: unknown,
  keys: readonly RowKey[],
): BreakdownRow[] | null {
  if (!Array.isArray(v) || v.length !== keys.length) {
    return null;
  }

  const rows = keys.map((key, i) => rowFromJson(v[i], key));

  return rows.every((r) => r !== undefined) ? rows : null;
}
