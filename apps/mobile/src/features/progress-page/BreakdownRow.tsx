import type { BreakdownRow as Row } from "@fluency-arcade/core/features/progress-page/breakdown";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelArt } from "@/components/ui/PixelArt";
import { DOWN_ROWS, UP_ROWS } from "@/features/wordbook/WordbookRow";
import { colors, fonts } from "@/theme/theme";

import { Cell, Spark, SPARK_W } from "./RowCells";
import { useRowFigures } from "./RowFigures";

/** The table's side padding, the card's content edge (`--pad`). */
export const TABLE_PAD = 16;

const CHEVRON_W = 28;
const COL_GAP = 10;

/** The name line: the row's name, its small chart and the chevron (its room kept, empty, on a row never played, so names wrap alike). */
function NameLine({
  name,
  row,
  open,
}: {
  name: ReactNode;
  row: Row | null;
  open: boolean;
}) {
  const unplayed = row !== null && row.series === null;

  return (
    <View style={styles.nameLine}>
      <Text style={[styles.name, unplayed && styles.nameUnplayed]}>{name}</Text>
      <Spark row={row} />
      <View
        style={[
          styles.chevron,
          unplayed && styles.noChevron,
          open && styles.chevronOpen,
        ]}
      >
        {!unplayed && (
          <PixelArt
            rows={open ? UP_ROWS : DOWN_ROWS}
            px={2}
            color={open ? colors.board : colors.ink}
          />
        )}
      </View>
    </View>
  );
}

/** SOLID (a grammar row's label) and RIGHT side by side, then SPEED; flat blocks while loading (`figures` null). */
function Cells({ figures }: { figures: ReturnType<typeof useRowFigures> }) {
  const t = useTranslations();

  return (
    <>
      <View style={styles.cells}>
        <Cell
          label={t("progressPage.names.solid")}
          figures={figures?.solid ?? null}
          style={styles.solidCell}
        />
        <Cell
          label={t("progressPage.names.right")}
          figures={figures?.right ?? null}
          style={styles.rightCell}
        />
      </View>
      <Cell
        label={t("progressPage.speed.name")}
        figures={figures?.speed ?? null}
        speed
      />
    </>
  );
}

/**
 * One BREAKDOWN row (board Pg53DTable, its phone layout): its name with
 * the small chart on its line, SOLID now and RIGHT over the window each
 * with this week's change, then SPEED with the share too slow. Tapping a
 * played row opens its charts (`children`) under it. While loading (`row`
 * null) the figures and chart are flat blocks; a row never played reads
 * NOT PLAYED YET and doesn't open.
 */
export function BreakdownRow({
  name,
  spoken,
  row,
  open,
  onToggle,
  children,
}: {
  /** A grammar row's form and meaning each in its own language. */
  name: ReactNode;
  /** The row's name in words, for its accessibility label. */
  spoken: string;
  /** Null while loading. */
  row: Row | null;
  open: boolean;
  onToggle: () => void;
  /** The opened row's charts. */
  children: ReactNode;
}) {
  const t = useTranslations();
  const figures = useRowFigures(row, spoken);

  if (row !== null && row.series === null) {
    const notPlayed = t("progressPage.breakdown.notPlayed");

    return (
      <View
        accessible
        accessibilityLabel={`${spoken}. ${notPlayed}`}
        style={[styles.row, styles.head]}
      >
        <NameLine name={name} row={row} open={false} />
        {/* The cells' room, unseen, so the row is as tall as a played one and its skeleton (as the web's never-played card is). */}
        <View>
          <View style={styles.unseen}>
            <Cells figures={null} />
          </View>
          <Text style={styles.notPlayed}>{notPlayed}</Text>
        </View>
      </View>
    );
  }

  const cells = (
    <>
      <NameLine name={name} row={row} open={open} />
      <Cells figures={figures} />
    </>
  );

  return (
    <View style={styles.row}>
      {figures ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel={figures.label}
          onPress={onToggle}
          style={[styles.head, open && styles.headOpen]}
        >
          {cells}
        </Pressable>
      ) : (
        <View style={styles.head}>{cells}</View>
      )}
      {open && children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { borderBottomWidth: 3, borderColor: colors.track },
  head: {
    gap: 8,
    justifyContent: "center",
    minHeight: 104,
    paddingVertical: 8,
    paddingHorizontal: TABLE_PAD,
    backgroundColor: colors.board,
  },
  headOpen: { backgroundColor: colors.accentPale },
  nameLine: { flexDirection: "row", alignItems: "center", columnGap: COL_GAP },
  name: {
    flex: 1,
    fontFamily: fonts.pixelBold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 1,
    color: colors.ink,
  },
  nameUnplayed: { color: colors.muted },
  chevron: {
    alignItems: "center",
    justifyContent: "center",
    width: CHEVRON_W,
    height: CHEVRON_W,
    backgroundColor: colors.track,
  },
  noChevron: { backgroundColor: "transparent" },
  chevronOpen: { backgroundColor: colors.ink },
  cells: { flexDirection: "row", columnGap: COL_GAP },
  unseen: { gap: 8, opacity: 0 },
  solidCell: { flex: 1 },
  rightCell: { width: SPARK_W + COL_GAP + CHEVRON_W },
  notPlayed: {
    position: "absolute",
    top: 0,
    left: 0,
    fontFamily: fonts.pixel,
    fontSize: 12,
    letterSpacing: 2,
    color: colors.muted,
  },
});
