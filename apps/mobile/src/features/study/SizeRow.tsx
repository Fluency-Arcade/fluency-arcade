import { sizeMax } from "@fluency-arcade/core/features/study/studyOptions";
import Slider from "@react-native-community/slider";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { colors, fonts } from "@/theme/theme";

import { BOARD_SIZES } from "./boardArt";
import { Row, type RowProps } from "./BoardRows";

/**
 * SIZE: the platform's slider from `min` to the deck's count (up to
 * `sizeMax`), styled to the board, and "10 / 12" beside it. Null `count`
 * while the deck is unknown (a failed read, the skeleton): the slider is
 * off and the total reads "–"; so is a deck with one size only.
 */
export function SizeRow({
  size,
  min,
  count,
  onSize,
  ...row
}: RowProps & {
  size: number;
  min: number;
  count: number | null;
  onSize: (n: number) => void;
}) {
  const t = useTranslations();
  const max = count === null ? size : Math.max(sizeMax(count), 1);
  const low = Math.min(min, max);
  // One size only (a 5-word deck as a drill): the thumb sits at the right
  // end, as all of them, and the slider is off.
  const single = low >= max;
  const off = row.off || count === null || count === 0 || single;

  return (
    <Row {...row}>
      <View style={styles.size}>
        <Slider
          accessibilityLabel={row.label}
          accessibilityValue={{
            text:
              count === null
                ? String(size)
                : t("study.count", { n: size, total: count }),
          }}
          style={styles.slider}
          minimumValue={single ? max - 1 : low}
          maximumValue={max}
          step={1}
          value={size}
          disabled={off}
          onValueChange={(n) => onSize(Math.round(n))}
          minimumTrackTintColor={off ? colors.line : colors.ink}
          maximumTrackTintColor={colors.line}
          thumbTintColor={off ? colors.line : colors.player}
        />
        <Text style={styles.sizeValue} accessibilityElementsHidden>
          {size}
          <Text style={styles.sizeOf}> / {count ?? "–"}</Text>
        </Text>
      </View>
    </Row>
  );
}

const styles = StyleSheet.create({
  size: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  slider: { flex: 1, height: BOARD_SIZES.arrow },
  sizeValue: {
    minWidth: 64,
    textAlign: "right",
    fontFamily: fonts.pixelBold,
    fontSize: 17,
    color: colors.ink,
  },
  sizeOf: { fontFamily: fonts.pixel, fontSize: 12, color: colors.softInk },
});
