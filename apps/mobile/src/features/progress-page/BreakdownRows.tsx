import {
  type Breakdown,
  type BreakdownRow as Row,
  type RowKey,
  rowKeys,
} from "@fluency-arcade/core/features/progress-page/breakdown";
import type { ProgressWindow } from "@fluency-arcade/core/features/progress-page/progressSeries";
import { rowName } from "@fluency-arcade/core/features/progress-page/rowName";
import { getPackShell } from "@fluency-arcade/core/packs/index";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { colors } from "@/theme/theme";

import { BreakdownRow } from "./BreakdownRow";
import { RowCharts } from "./RowCharts";

/**
 * Every row of the breakdown, each opening to its charts and closing the
 * one open before, as the Wordbook's rows do; while `rows` loads (null)
 * every name is in place and the figures are flat blocks.
 */
export function Rows({
  packId,
  window,
  by,
  topics,
  rows,
}: {
  packId: string;
  window: ProgressWindow;
  by: Breakdown;
  topics: readonly Topic[];
  rows: Row[] | null;
}) {
  const t = useTranslations();
  const [open, setOpen] = useState<string | null>(null);
  const pack = getPackShell(packId);
  const entries: { k: RowKey; row: Row | null }[] = rows
    ? rows.map((row) => ({ k: row, row }))
    : rowKeys(by, { topics, grammar: [] }).map((k) => ({ k, row: null }));

  return (
    <View style={rowsStyle}>
      {entries.map(({ k, row }) => {
        // The app has no grammar rows.
        if (k.by === "grammar") {
          return null;
        }

        const { name, spoken, where } = rowName(k, pack, t);
        const isOpen = open === k.key && row?.series != null;

        return (
          <BreakdownRow
            key={k.key}
            name={name}
            spoken={spoken}
            row={row}
            open={isOpen}
            onToggle={() => {
              setOpen(isOpen ? null : k.key);
            }}
          >
            {row?.series && (
              <RowCharts window={window} series={row.series} where={where} />
            )}
          </BreakdownRow>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  rows: { borderTopWidth: 3, borderColor: colors.ink },
});

/** The rows' top rule, which the load-failed line takes too. */
export const rowsStyle = styles.rows;
