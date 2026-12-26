import { LABELS } from "@fluency-arcade/core/features/wordbook/itemLabel";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { colors } from "@/theme/theme";

import { AllProgress } from "./AllProgress";
import { boardStyles } from "./boardStyles";
import { focusStyles } from "./focusStyles";
import { KindSwitch } from "./KindSwitch";
import { LABEL_COLOR, LabelMeter } from "./LabelMeter";
import { Panel } from "./Panel";
import { chartStyles } from "./ProgressCharts";

/** Each skeleton row's word block widths, so the column doesn't read as one bar. */
const WIDTHS = [96, 72, 120, 84, 64] as const;
/** Trouble word and meaning widths, as round 56's loading board draws them. */
const TROUBLE = [
  [70, 210],
  [84, 150],
  [64, 230],
  [76, 140],
  [56, 190],
] as const;

/**
 * The Wordbook while the pack's words and the account's Wordbook load
 * (boards Wb52 and Wb56FPhone, loading): FOCUS TODAY and PROGRESS with
 * their headings and flat blocks where PRACTISE, the trouble words and the
 * numbers go, in the board's own sizes (`focusStyles`), then the panel with the tools' and rows'
 * blocks under WORDS / PHRASES, drawn as WORDS. No spinner; hidden from screen readers but for one LOADING… line.
 */
export function WordbookSkeleton() {
  const t = useTranslations();

  return (
    <>
      <Text
        accessibilityRole="text"
        accessibilityLiveRegion="polite"
        style={styles.status}
      >
        {t("wordbook.loading")}
      </Text>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.skeleton}
      >
        <FocusSkeleton />
        <View style={boardStyles.board}>
          <Text style={boardStyles.title}>{t("wordbook.progress.title")}</Text>
          <View style={styles.counts}>
            {LABELS.map((label) => (
              <View
                key={label}
                style={[styles.count, { backgroundColor: LABEL_COLOR[label] }]}
              >
                <LabelMeter label={label} size={6} />
                <View style={styles.countN} />
              </View>
            ))}
          </View>
          <View style={chartStyles.charts}>
            <View style={[styles.block, chartStyles.chart, styles.chart]} />
            <View style={[styles.block, chartStyles.chart, styles.chart]} />
          </View>
          <AllProgress still />
        </View>
        <Panel>
          <KindSwitch />
          <View style={styles.tools}>
            <View style={[styles.block, styles.search]} />
            <View style={[styles.block, styles.filter]} />
          </View>
          <View style={styles.rows}>
            {WIDTHS.map((width) => (
              <View key={width} style={styles.row}>
                <View style={[styles.block, styles.target, { width }]} />
                <View style={[styles.block, styles.base]} />
                <View style={styles.meta}>
                  <View style={[styles.block, styles.metaMain]} />
                  <View style={[styles.block, styles.metaSub]} />
                </View>
              </View>
            ))}
          </View>
        </Panel>
      </View>
    </>
  );
}

/** WEAKEST TOPIC's, TRIPS YOU UP's, MIXED UP's or RIGHT BUT SLOW's caption, blocks for its name and figure line, and its button's, in the part's row (`row`: TRIPS YOU UP's or MIXED UP's taller one). */
function NamePart({
  caption,
  row,
}: {
  caption: string;
  row?: "trips" | "pair";
}) {
  return (
    <View style={focusStyles.part}>
      <Text style={boardStyles.caption}>{caption}</Text>
      <View
        style={[
          focusStyles.weakRow,
          row === "trips" && focusStyles.tripsRow,
          row === "pair" && focusStyles.pairRow,
        ]}
      >
        <View style={focusStyles.weakTopic}>
          <View style={[styles.block, styles.weakName]} />
          <View style={[styles.block, styles.weakSolid]} />
        </View>
        <View style={[styles.block, styles.play]} />
      </View>
    </View>
  );
}

/** FOCUS TODAY while it loads: its headings, PRACTISE's block, the trouble words' rows of blocks, and the weakest topic's, TRIPS YOU UP's, MIXED UP's and RIGHT BUT SLOW's, their buttons included. */
function FocusSkeleton() {
  const t = useTranslations();

  return (
    <View style={boardStyles.board}>
      <Text style={boardStyles.title}>{t("wordbook.focus.title")}</Text>
      <View style={focusStyles.due}>
        <Text style={boardStyles.caption}>{t("wordbook.focus.dueTitle")}</Text>
        <View style={focusStyles.dueBlock} />
      </View>
      <View style={focusStyles.part}>
        <Text style={boardStyles.caption}>
          {t("wordbook.focus.troubleTitle")}
        </Text>
        <View style={focusStyles.troubleBox}>
          {TROUBLE.map(([word, meaning], i) => (
            <View
              key={word}
              style={[
                focusStyles.troubleRow,
                i === TROUBLE.length - 1 && focusStyles.lastRow,
              ]}
            >
              <View style={focusStyles.troubleWord}>
                <View style={[styles.block, styles.word, { width: word }]} />
                <View
                  style={[styles.block, styles.meaning, { width: meaning }]}
                />
              </View>
              <View style={[styles.block, styles.stat]} />
            </View>
          ))}
        </View>
      </View>
      <NamePart caption={t("wordbook.focus.weakTopicTitle")} />
      <NamePart caption={t("wordbook.focus.tripsTitle")} row="trips" />
      <NamePart caption={t("wordbook.focus.mixedTitle")} row="pair" />
      <NamePart caption={t("wordbook.focus.slowTitle")} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Read out, not shown: the blocks are what a sighted player sees.
  status: { position: "absolute", width: 1, height: 1, opacity: 0 },
  skeleton: { gap: 16 },
  block: { backgroundColor: colors.track },
  word: { maxWidth: "40%", height: 18 },
  meaning: { maxWidth: "80%", height: 13, marginTop: 4 },
  stat: { width: 90, height: 13 },
  weakName: { width: 150, maxWidth: "100%", height: 16 },
  weakSolid: { width: 100, height: 12 },
  // PLAY's size, as PRACTISE's block stands for PRACTISE.
  play: { width: 96, height: 44 },
  counts: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  count: {
    width: "48.5%",
    flexGrow: 1,
    gap: 6,
    height: 61,
    paddingHorizontal: 8,
    paddingTop: 8,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  countN: { width: 44, height: 22, backgroundColor: colors.skeletonInk },
  chart: { height: 96 },
  tools: { flexDirection: "row", gap: 8, padding: 12, paddingBottom: 0 },
  search: { flex: 1, height: 44 },
  filter: { width: 120, height: 44 },
  rows: { marginTop: 12, borderTopWidth: 3, borderColor: colors.ink },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    height: 55,
    paddingHorizontal: 12,
    borderBottomWidth: 3,
    borderColor: colors.track,
  },
  target: { height: 20 },
  base: { width: 56, height: 14 },
  meta: { flex: 1, alignItems: "flex-end", gap: 6 },
  metaMain: { width: 48, height: 16 },
  metaSub: { width: 64, height: 10 },
});
