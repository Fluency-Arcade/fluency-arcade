import {
  langText,
  mainMeaning,
  targetText,
} from "@fluency-arcade/core/game/types";
import type { Item, LanguagePack } from "@fluency-arcade/core/packs/types";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { LangText } from "@/components/LangText";
import { colors, fonts } from "@/theme/theme";

import { LANE_NAMES } from "./LaneChart";

/** Targets this long or longer are set a size smaller, to fit their two lines: the web's `LONG_TARGET`. */
const LONG_TARGET = 28;

const WORD = 24;
const MEANING = 15;

/** A word stats page's lavender frame and white card, as an opened Wordbook row's, with its parts in a column. */
export function WordStatsFrame({ children }: { children: ReactNode }) {
  return (
    <View style={styles.frame}>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

/** The parts of the head the page's skeleton keeps too: the word's, the meaning's and the counts' boxes, two lines each. */
export const headStyles = StyleSheet.create({
  head: { alignItems: "flex-start", gap: 4 },
  word: {
    minHeight: 2 * 1.1 * WORD,
    fontSize: WORD,
    lineHeight: 1.1 * WORD,
    color: colors.ink,
  },
  wordLong: { fontSize: 0.75 * WORD },
  meaning: {
    minHeight: 2 * 1.3 * MEANING,
    fontSize: MEANING,
    lineHeight: 1.3 * MEANING,
    color: colors.muted,
  },
  score: {
    fontFamily: fonts.pixel,
    fontSize: 13,
    lineHeight: 17,
    letterSpacing: 2,
    color: colors.muted,
  },
});

/**
 * The word (two lines' room), its meaning (two lines, then "…") and its
 * label's tag, then its all-time counts and the day it was last answered,
 * a line each, as the web's at phone width.
 */
export function WordStatsHead({
  pack,
  item,
  tag,
  score,
  lastSeen,
}: {
  pack: LanguagePack;
  item: Item;
  tag: ReactNode;
  /** "61 OF 90 RIGHT". */
  score: string;
  /** "LAST SEEN TODAY". */
  lastSeen: string;
}) {
  return (
    <>
      <View style={headStyles.head}>
        <LangText
          accessibilityRole="header"
          t={targetText(pack.meta.target, item)}
          style={[
            headStyles.word,
            item.target.length >= LONG_TARGET && headStyles.wordLong,
          ]}
        />
        <LangText
          t={langText(pack.meta.base, mainMeaning(item))}
          numberOfLines={2}
          style={headStyles.meaning}
        />
        {tag}
      </View>
      <View accessible>
        <Text style={headStyles.score}>{score}</Text>
        <Text style={headStyles.score}>{lastSeen}</Text>
      </View>
    </>
  );
}

/** A section's head over a ruled line: TYPICAL SPEED, BY GAME. */
export function SectionHead({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" style={styles.sectionHead}>
      {children}
    </Text>
  );
}

/** The parts the page's skeleton keeps: sections, BY GAME's rows and the axis under the TYPICAL SPEED chart. */
export const statsStyles = StyleSheet.create({
  section: { gap: 10 },
  games: { gap: 14 },
  game: {
    gap: 8,
    paddingBottom: 14,
    borderBottomWidth: 2,
    borderColor: colors.line,
  },
  // The last row keeps its rule's room, unseen, so every row is one height.
  gameLast: { borderColor: "transparent" },
  top: { flexDirection: "row", alignItems: "flex-start", gap: 16 },
  name: { flex: 1, gap: 3 },
  way: {
    minHeight: 2 * 1.2 * 17,
    fontFamily: fonts.words,
    fontSize: 17,
    lineHeight: 1.2 * 17,
    color: colors.ink,
  },
  count: {
    minHeight: 2 * 1.2 * 14,
    fontFamily: fonts.words,
    fontSize: 14,
    lineHeight: 1.2 * 14,
    color: colors.muted,
  },
  countWeak: { color: colors.wrongInk },
  typical: { alignItems: "flex-end", gap: 2 },
  typicalValue: {
    fontFamily: fonts.words,
    fontSize: 20,
    lineHeight: 24,
    color: colors.ink,
  },
  typicalLabel: {
    fontFamily: fonts.pixel,
    fontSize: 12,
    letterSpacing: 1,
    color: colors.muted,
  },
  axis: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: -6,
    marginRight: LANE_NAMES,
  },
  axisText: {
    fontFamily: fonts.pixel,
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 1,
    color: colors.muted,
  },
});

const styles = StyleSheet.create({
  frame: { padding: 8, marginRight: 8, backgroundColor: colors.track },
  card: {
    gap: 14,
    padding: 14,
    overflow: "hidden",
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.line,
  },
  sectionHead: {
    paddingTop: 8,
    fontFamily: fonts.pixelBold,
    fontSize: 12,
    letterSpacing: 2,
    color: colors.muted,
    borderTopWidth: 3,
    borderColor: colors.ink,
  },
});
