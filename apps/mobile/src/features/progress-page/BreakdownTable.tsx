import {
  type Breakdown,
  type BreakdownRow as Row,
  breakdownsOf,
} from "@fluency-arcade/core/features/progress-page/breakdown";
import { readBy } from "@fluency-arcade/core/features/progress-page/progressParams";
import type { ProgressWindow } from "@fluency-arcade/core/features/progress-page/progressSeries";
import { focusKindName } from "@fluency-arcade/core/features/wordbook/focusKindName";
import { offeredTopics } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import { getPackShell, loadPack } from "@fluency-arcade/core/packs/index";
import { type Topic, TOPICS } from "@fluency-arcade/core/packs/topics";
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

/** The switches a pack offering these topics shows: GAME, DIFFICULTY, PROMPT and TOPIC; the app has no GRAMMAR rows. */
const appBreakdowns = (topics: readonly Topic[]) =>
  breakdownsOf({ topics, grammar: [] });

/** The most the app's table offers, which its `by` route param names: TOPIC with every topic. */
export const APP_BREAKDOWNS = appBreakdowns(TOPICS);

/**
 * The table with its switch and caption: the rows once read, their
 * skeleton while they load (`rows` null, the pack's too), the load-failed
 * line with RETRY if the read fails.
 */
function Table({
  packId,
  window,
  by,
  topics,
  rows,
  failed,
}: {
  packId: string;
  window: ProgressWindow;
  by: Breakdown;
  topics: readonly Topic[];
  rows: Row[] | null;
  /** The read failed: its RETRY. */
  failed: (() => void) | null;
}) {
  const t = useTranslations();
  const router = useRouter();
  const pack = getPackShell(packId);
  const shared = { packId, window, by, topics };

  return (
    <View style={styles.table}>
      <View style={styles.top}>
        <Text accessibilityRole="header" style={p.name}>
          {t("progressPage.breakdown.name")}
        </Text>
        <Tabs
          label={t("progressPage.breakdown.switchLabel")}
          options={appBreakdowns(topics).map((b) => ({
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

/** The table once the pack's words are in: its offered topics, TOPIC's rows, and the rows read for `by`, GAME if the pack offers no topics. */
function PackTable({
  packId,
  window,
  by,
}: {
  packId: string;
  window: ProgressWindow;
  by: Breakdown;
}) {
  const topics = offeredTopics(use(loadPack(packId)), "words");
  const shown = readBy({ by }, appBreakdowns(topics));
  const { data, isError, refetch } = useQuery(
    breakdownQuery(packId, window, shown, topics),
  );

  return (
    <Table
      packId={packId}
      window={window}
      by={shown}
      topics={topics}
      rows={data ?? null}
      failed={isError ? () => void refetch() : null}
    />
  );
}

/**
 * BREAKDOWN under PACK COVERAGE (#1055, round 53 option D's phone board
 * `Pg53DTable`): the GAME / DIFFICULTY / PROMPT / TOPIC switch (#1034),
 * which sets the screen's `by` route param, a caption, a row per game,
 * difficulty, prompt kind or offered topic, and a line on what counts. A
 * new breakdown or window shows the rows' skeleton until they are read;
 * a failed read the load-failed line with RETRY. Until the pack's words
 * are in, the skeleton holds every topic's room (each pack offers them all).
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
          topics={TOPICS}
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
