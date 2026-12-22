import {
  type Breakdown,
  type BreakdownRow as Row,
  breakdownsOf,
  type RowKey,
  rowKeys,
} from "@fluency-arcade/core/features/progress-page/breakdown";
import type { ProgressWindow } from "@fluency-arcade/core/features/progress-page/progressSeries";
import { rowName } from "@fluency-arcade/core/features/progress-page/rowName";
import { focusKindName } from "@fluency-arcade/core/features/wordbook/focusKindName";
import { getPackShell } from "@fluency-arcade/core/packs/index";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LoadFailed } from "@/features/wordbook/Messages";
import { breakdownQuery } from "@/features/wordbook/wordbookQueries";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { BreakdownRow, TABLE_PAD } from "./BreakdownRow";
import { progressStyles as p } from "./progressStyles";
import { RowCharts } from "./RowCharts";
import { Tabs } from "./Tabs";

/** The app's switches: GAME, DIFFICULTY and PROMPT; TOPIC and GRAMMAR rows come with #1034. */
const NONE_OFFERED = { topics: [], grammar: [] };

/** The breakdowns the app's table offers, which its `by` route param names. */
export const APP_BREAKDOWNS = breakdownsOf(NONE_OFFERED);

/**
 * Every row of the breakdown, each opening to its charts and closing the
 * one open before, as the Wordbook's rows do; while `rows` loads (null)
 * every name is in place and the figures are flat blocks.
 */
function Rows({
  packId,
  window,
  by,
  rows,
}: {
  packId: string;
  window: ProgressWindow;
  by: Breakdown;
  rows: Row[] | null;
}) {
  const t = useTranslations();
  const [open, setOpen] = useState<string | null>(null);
  const pack = getPackShell(packId);
  const entries: { k: RowKey; row: Row | null }[] = rows
    ? rows.map((row) => ({ k: row, row }))
    : rowKeys(by, NONE_OFFERED).map((k) => ({ k, row: null }));

  return (
    <View style={styles.rows}>
      {entries.map(({ k, row }) => {
        // The app has no grammar rows yet (#1034).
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

/**
 * BREAKDOWN under PACK COVERAGE (#1055, round 53 option D's phone board
 * `Pg53DTable`): the GAME / DIFFICULTY / PROMPT switch, which sets the
 * screen's `by` route param, a caption, a row per game, difficulty or
 * prompt kind, and a line on what counts. A new breakdown or window shows
 * the rows' skeleton until they are read; a failed read the load-failed
 * line with RETRY.
 */
export function BreakdownTable({
  packId,
  window,
  by,
}: {
  packId: string;
  window: ProgressWindow;
  by: Breakdown;
}) {
  const t = useTranslations();
  const router = useRouter();
  const { data, isError, refetch } = useQuery(
    breakdownQuery(packId, window, by),
  );
  const pack = getPackShell(packId);

  return (
    <View style={styles.table}>
      <View style={styles.top}>
        <Text accessibilityRole="header" style={p.name}>
          {t("progressPage.breakdown.name")}
        </Text>
        <Tabs
          label={t("progressPage.breakdown.switchLabel")}
          options={APP_BREAKDOWNS.map((b) => ({
            value: b,
            label: t(`progressPage.breakdown.by.${b}`),
          }))}
          selected={by}
          onSelect={(b) => router.setParams({ by: b })}
          onCard
        />
      </View>
      <Text style={styles.caption}>
        {t("progressPage.breakdown.caption", {
          window: t(`progressPage.breakdown.windowText.${window}`),
          per: t(`progressPage.per.${window}`),
        })}
      </Text>
      {data ? (
        <Rows key={by} packId={packId} window={window} by={by} rows={data} />
      ) : isError ? (
        <View style={styles.rows}>
          <LoadFailed
            text={t("progressPage.loadFailed")}
            onRetry={() => void refetch()}
          />
        </View>
      ) : (
        <>
          <Text
            accessibilityRole="text"
            accessibilityLiveRegion="polite"
            style={styles.status}
          >
            {t("progressPage.loading")}
          </Text>
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
          >
            <Rows packId={packId} window={window} by={by} rows={null} />
          </View>
        </>
      )}
      <Text style={styles.foot}>
        {t(`progressPage.breakdown.foot.${by}`, {
          listening: focusKindName("toTarget", pack, t),
          typingRace: t("modes.typing-race"),
        })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  table: {
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(8),
  },
  top: {
    gap: 12,
    paddingTop: 16,
    paddingHorizontal: TABLE_PAD,
    paddingBottom: 10,
  },
  caption: {
    paddingHorizontal: TABLE_PAD,
    paddingBottom: 14,
    fontFamily: fonts.words,
    fontSize: 15,
    lineHeight: 21,
    color: colors.softInk,
  },
  rows: { borderTopWidth: 3, borderColor: colors.ink },
  foot: {
    paddingTop: 12,
    paddingHorizontal: TABLE_PAD,
    paddingBottom: 16,
    fontFamily: fonts.words,
    fontSize: 14,
    lineHeight: 20,
    color: colors.softInk,
  },
  // Read out, not shown: the blocks are what a sighted player sees.
  status: { position: "absolute", width: 1, height: 1, opacity: 0 },
});
