import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelArt } from "@/components/ui/PixelArt";
import { usePlaySound } from "@/features/sound/usePlaySound";
import { colors, fonts } from "@/theme/theme";

import { PLAY_ROWS, STEP_ROWS } from "./boardArt";

/** The agreed sizes of round 72 option A: arrow buttons, row height, gaps between rows and the labels' size. */
export const BOARD_SIZES = { arrow: 36, row: 56, gap: 14, label: 13 } as const;

/** What every row of the options board shares: its label, whether the cursor is on it, whether it is greyed (LEVEL off NEW WORDS, or the skeleton's), and whether its label sits beside it (a tablet) or over it (a phone). */
export type RowProps = {
  label: string;
  current: boolean;
  off: boolean;
  wide: boolean;
};

/** A row's frame: the ▶ cursor while it is the current row, its label, and the control. */
export function Row({
  label,
  current,
  off,
  wide,
  children,
}: RowProps & { children: ReactNode }) {
  return (
    <View
      accessibilityLabel={label}
      style={[styles.row, wide && styles.rowWide, current && styles.current]}
    >
      {current && (
        <View style={styles.cursor}>
          <PixelArt rows={PLAY_ROWS} px={2} color={colors.ink} />
        </View>
      )}
      <Text style={[styles.label, wide && styles.labelWide, off && styles.off]}>
        {label}
      </Text>
      {children}
    </View>
  );
}

/**
 * A cycling row (DECK, LEVEL, DIRECTION, TYPE): ◂ value ▸, the deck's
 * count beside its name and a line under it where it has one, and the dot
 * strip of where the value sits in its list. The arrows are disabled while
 * the row is off.
 */
export function CycleRow({
  value,
  count,
  line,
  missed = false,
  at,
  of,
  skipped,
  onStep,
  ...row
}: RowProps & {
  value: ReactNode;
  /** DECK's count; left out on the other rows. */
  count?: ReactNode;
  line?: ReactNode;
  /** LAST GAME's value shows in the rival's colour. */
  missed?: boolean;
  /** The value's place in its list, and the list's length. */
  at: number;
  of: number;
  /** Whether the value at a place is greyed, so ◂ ▸ skip it; its dot is hollow. */
  skipped?: (i: number) => boolean;
  onStep: (delta: 1 | -1) => void;
}) {
  const t = useTranslations();

  return (
    <Row {...row}>
      <View style={styles.cycle}>
        <StepButton
          delta={-1}
          name={t("study.board.previous", { option: row.label })}
          off={row.off}
          onStep={onStep}
        />
        <View style={styles.value} accessibilityLiveRegion="polite">
          <Text
            numberOfLines={1}
            style={[
              styles.valueName,
              missed && styles.missed,
              row.off && styles.off,
            ]}
          >
            {value}
            {count !== undefined && <Text style={styles.count}> {count}</Text>}
          </Text>
          {line !== undefined && (
            <Text numberOfLines={1} style={styles.line}>
              {line}
            </Text>
          )}
          <View style={styles.dots} accessibilityElementsHidden>
            {/* Index keys: the list is fixed while shown. */}
            {Array.from({ length: of }, (_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i === at
                    ? styles.dotOn
                    : skipped?.(i) === true && styles.dotOff,
                ]}
              />
            ))}
          </View>
        </View>
        <StepButton
          delta={1}
          name={t("study.board.next", { option: row.label })}
          off={row.off}
          onStep={onStep}
        />
      </View>
    </Row>
  );
}

function StepButton({
  delta,
  name,
  off,
  onStep,
}: {
  delta: 1 | -1;
  name: string;
  off: boolean;
  onStep: (delta: 1 | -1) => void;
}) {
  const playSound = usePlaySound();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityState={{ disabled: off }}
      disabled={off}
      hitSlop={4}
      onPress={() => {
        playSound("toggle");
        onStep(delta);
      }}
      style={({ pressed }) => [
        styles.arrow,
        off && styles.arrowOff,
        pressed && styles.pressed,
      ]}
    >
      <PixelArt
        rows={delta < 0 ? STEP_ROWS.previous : STEP_ROWS.next}
        px={2}
        color={off ? colors.line : colors.ink}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: BOARD_SIZES.row,
    justifyContent: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderWidth: 3,
    borderColor: "transparent",
  },
  rowWide: { flexDirection: "row", alignItems: "center", gap: 12 },
  current: { backgroundColor: colors.accentPale, borderColor: colors.ink },
  cursor: { position: "absolute", left: -16, top: "50%", marginTop: -7 },
  label: {
    fontFamily: fonts.pixel,
    fontSize: BOARD_SIZES.label,
    letterSpacing: 2,
    color: colors.softInk,
  },
  labelWide: { width: 96 },
  off: { color: colors.line },
  cycle: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  value: { flex: 1, alignItems: "center", gap: 3 },
  valueName: {
    fontFamily: fonts.pixelBold,
    fontSize: 17,
    letterSpacing: 2,
    color: colors.ink,
  },
  missed: { color: colors.rivalInk },
  count: { fontFamily: fonts.pixel, color: colors.softInk },
  line: { fontFamily: fonts.words, fontSize: 13, color: colors.softInk },
  dots: { flexDirection: "row", gap: 3 },
  dot: { width: 5, height: 5, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.ink },
  dotOff: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.line,
  },
  arrow: {
    width: BOARD_SIZES.arrow,
    height: BOARD_SIZES.arrow,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: colors.ink,
    backgroundColor: colors.white,
  },
  arrowOff: { borderColor: colors.line },
  pressed: { backgroundColor: colors.accentPale },
});
