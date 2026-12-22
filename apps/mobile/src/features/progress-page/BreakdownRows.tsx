import {
  type Breakdown,
  type BreakdownRow as Row,
  type RowKey,
  rowKeys,
} from "@fluency-arcade/core/features/progress-page/breakdown";
import {
  offeredIds,
  type OfferedRows,
} from "@fluency-arcade/core/features/progress-page/offeredRows";
import type { ProgressWindow } from "@fluency-arcade/core/features/progress-page/progressSeries";
import {
  grammarRowName,
  rowName,
} from "@fluency-arcade/core/features/progress-page/rowName";
import { getPackShell } from "@fluency-arcade/core/packs/index";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { type ReactNode, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { colors } from "@/theme/theme";

import { BreakdownRow } from "./BreakdownRow";
import { RowCharts } from "./RowCharts";

/**
 * A row's name, in words for its accessibility label (`spoken`), and how
 * its charts' captions name it (`where`): a grammar row's by its grammar
 * point, its form free to break after each slash (`mon/ma/mes/…`).
 */
function nameOf(
  k: RowKey,
  pack: PackShell,
  offered: OfferedRows,
  t: Parameters<typeof rowName>[2],
): { name: ReactNode; spoken: string; where: string } {
  if (k.by !== "grammar") {
    return rowName(k, pack, t);
  }

  const point = offered.grammar.find((g) => g.id === k.key);

  if (!point) {
    return { name: null, spoken: "", where: "" };
  }

  const { form, meaning, spoken, where } = grammarRowName(point, pack, t);

  return {
    name: (
      <>
        <LangText t={{ ...form, text: form.text.replaceAll("/", "/\u200b") }} />{" "}
        <LangText t={meaning} />
      </>
    ),
    spoken,
    where,
  };
}

/**
 * Every row of the breakdown, each opening to its charts and closing the
 * one open before, as the Wordbook's rows do; while `rows` loads (null)
 * every name is in place and the figures are flat blocks.
 */
export function Rows({
  packId,
  window,
  by,
  offered,
  rows,
}: {
  packId: string;
  window: ProgressWindow;
  by: Breakdown;
  offered: OfferedRows;
  rows: Row[] | null;
}) {
  const t = useTranslations();
  const [open, setOpen] = useState<string | null>(null);
  const pack = getPackShell(packId);
  const entries: { k: RowKey; row: Row | null }[] = rows
    ? rows.map((row) => ({ k: row, row }))
    : rowKeys(by, offeredIds(offered)).map((k) => ({ k, row: null }));

  return (
    <View style={rowsStyle}>
      {entries.map(({ k, row }) => {
        const { name, spoken, where } = nameOf(k, pack, offered, t);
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
              <RowCharts
                window={window}
                series={row.series}
                where={where}
                solid={k.by !== "grammar"}
              />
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
