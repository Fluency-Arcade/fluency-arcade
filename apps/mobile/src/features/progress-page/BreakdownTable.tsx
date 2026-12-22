import {
  type Breakdown,
  type BreakdownRow as Row,
  breakdownsOf,
} from "@fluency-arcade/core/features/progress-page/breakdown";
import {
  offeredIds,
  type OfferedRows,
  offeredRows,
} from "@fluency-arcade/core/features/progress-page/offeredRows";
import { readBy } from "@fluency-arcade/core/features/progress-page/progressParams";
import type { ProgressWindow } from "@fluency-arcade/core/features/progress-page/progressSeries";
import { focusKindName } from "@fluency-arcade/core/features/wordbook/focusKindName";
import { getPackShell, loadPack } from "@fluency-arcade/core/packs/index";
import { TOPICS } from "@fluency-arcade/core/packs/topics";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Suspense, use } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LoadFailed } from "@/features/wordbook/Messages";
import { breakdownQuery } from "@/features/wordbook/wordbookQueries";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { TABLE_PAD } from "./BreakdownRow";
import { Rows, rowsStyle } from "./BreakdownRows";
import { progressStyles as p } from "./progressStyles";
import { Tabs } from "./Tabs";

/** The switches a pack offering these rows shows: GAME, DIFFICULTY and PROMPT, then TOPIC and GRAMMAR where it has rows for them. */
const shownBreakdowns = (offered: OfferedRows) =>
  breakdownsOf(offeredIds(offered));

/** What the skeleton holds room for until the pack's words are in: every topic (each pack offers them all), no grammar point. */
const BEFORE_PACK: OfferedRows = { topics: TOPICS, grammar: [] };

/**
 * The table with its switch and caption: the rows once read, their
 * skeleton while they load (`rows` null, the pack's too), the load-failed
 * line with RETRY if the read fails.
 */
function Table({
  packId,
  window,
  by,
  offered,
  rows,
  failed,
}: {
  packId: string;
  window: ProgressWindow;
  by: Breakdown;
  offered: OfferedRows;
  rows: Row[] | null;
  /** The read failed: its RETRY. */
  failed: (() => void) | null;
}) {
  const t = useTranslations();
  const router = useRouter();
  const pack = getPackShell(packId);
  const shared = { packId, window, by, offered };

  return (
    <View style={styles.table}>
      <View style={styles.top}>
        <Text accessibilityRole="header" style={p.name}>
          {t("progressPage.breakdown.name")}
        </Text>
        <Tabs
          label={t("progressPage.breakdown.switchLabel")}
          options={shownBreakdowns(offered).map((b) => ({
            value: b,
            label: t(`progressPage.breakdown.by.${b}`),
          }))}
          selected={by}
          onSelect={(b) => router.setParams({ by: b })}
          onCard
        />
      </View>
      <Text style={styles.caption}>
        {t(
          by === "grammar"
            ? "progressPage.breakdown.grammarCaption"
            : "progressPage.breakdown.caption",
          {
            window: t(`progressPage.breakdown.windowText.${window}`),
            per: t(`progressPage.per.${window}`),
          },
        )}
      </Text>
      {rows ? (
        <Rows key={by} {...shared} rows={rows} />
      ) : failed ? (
        <View style={rowsStyle}>
          <LoadFailed text={t("progressPage.loadFailed")} onRetry={failed} />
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
            <Rows {...shared} rows={null} />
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

/** The table once the pack's words are in: its offered topics and grammar points, TOPIC's and GRAMMAR's rows, and the rows read for `by`, GAME if the pack offers none for it. */
function PackTable({
  packId,
  window,
  by,
}: {
  packId: string;
  window: ProgressWindow;
  by: Breakdown;
}) {
  const offered = offeredRows(use(loadPack(packId)));
  const shown = readBy({ by }, shownBreakdowns(offered));
  const { data, isError, refetch } = useQuery(
    breakdownQuery(packId, window, shown, offeredIds(offered)),
  );

  return (
    <Table
      packId={packId}
      window={window}
      by={shown}
      offered={offered}
      rows={data ?? null}
      failed={isError ? () => void refetch() : null}
    />
  );
}

/**
 * BREAKDOWN under PACK COVERAGE (#1055, round 53 option D's phone board
 * `Pg53DTable`): the GAME / DIFFICULTY / PROMPT / TOPIC / GRAMMAR switch
 * (#1034, #1054), which sets the screen's `by` route param, a caption, a
 * row per game, difficulty, prompt kind, offered topic or offered grammar
 * point, and a line on what counts. A
 * new breakdown or window shows the rows' skeleton until they are read;
 * a failed read the load-failed line with RETRY. Until the pack's words
 * are in, the skeleton holds every topic's room (each pack offers them
 * all); the Wordbook that opens the page has read the pack already.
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
  return (
    <Suspense
      fallback={
        <Table
          packId={packId}
          window={window}
          by={by}
          offered={BEFORE_PACK}
          rows={null}
          failed={null}
        />
      }
    >
      <PackTable packId={packId} window={window} by={by} />
    </Suspense>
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
