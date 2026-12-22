import {
  chartMark,
  type ScriptLessonState,
} from "@fluency-arcade/core/features/script/scriptLesson";
import type {
  LanguageInfo,
  ScriptLetter,
} from "@fluency-arcade/core/packs/types";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { colors, pixelShadow } from "@/theme/theme";

/** The end's chart: ten letters to a row, at the web's phone sizes. */
const FULL_COLUMNS = 10;
const FULL_GAP = 6;
const FULL_BORDER = 3;
/** The end's letter size, the web's phone size, at most. */
const FULL_LETTER = 16;

/**
 * The whole chart over the lesson (option D, the web's `ChartStrip`):
 * finished groups' letters in teal, this group's lit with a gold edge,
 * later ones faint. `full` is the end's bigger chart, ten to a row filling
 * its width, every letter teal.
 */
export function ChartStrip({
  letters,
  state,
  language,
  full = false,
}: {
  letters: readonly ScriptLetter[];
  state: ScriptLessonState;
  language: LanguageInfo;
  full?: boolean;
}) {
  const t = useTranslations();
  // The full chart's width, measured, so ten cells and their gaps fill it.
  const [width, setWidth] = useState(0);
  // Rounded down: a cell a fraction too wide would wrap the tenth onto the next row.
  const fullCell = Math.floor(
    (width - (FULL_COLUMNS - 1) * FULL_GAP) / FULL_COLUMNS,
  );
  // Fits inside the cell's borders: on a 320dp phone a cell is 18 wide, and a 16 kana was cut off there (#1052).
  const fullLetter = Math.min(FULL_LETTER, fullCell - 2 * FULL_BORDER - 2);
  const done = letters.filter((l) => chartMark(state, l.group) === "done");

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t("script.chart", {
        done: done.length,
        total: letters.length,
      })}
      onLayout={full ? (e) => setWidth(e.nativeEvent.layout.width) : undefined}
      style={full ? styles.chart : styles.strip}
    >
      {letters.map((l) => {
        const mark = chartMark(state, l.group);

        return (
          <View
            key={l.letter}
            style={[
              styles.cell,
              full && [styles.fullCell, { width: fullCell }],
              mark === "done" && styles.cellDone,
              mark === "now" && styles.cellNow,
            ]}
          >
            <LangText
              t={{ text: l.letter, lang: language.code, dir: language.dir }}
              style={[
                styles.letter,
                full && { fontSize: fullLetter },
                mark !== "later" && styles.letterLit,
              ]}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 4,
  },
  chart: {
    alignSelf: "stretch",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: FULL_GAP,
  },
  cell: {
    alignItems: "center",
    justifyContent: "center",
    width: 26,
    aspectRatio: 1,
    borderWidth: 2,
    borderColor: colors.line,
  },
  fullCell: { borderWidth: FULL_BORDER },
  cellDone: {
    backgroundColor: colors.playerPale,
    borderColor: colors.playerInk,
  },
  cellNow: {
    backgroundColor: colors.board,
    borderColor: colors.ink,
    boxShadow: pixelShadow(3, colors.accent),
  },
  letter: { fontSize: 14, color: colors.line },
  letterLit: { color: colors.ink },
});
