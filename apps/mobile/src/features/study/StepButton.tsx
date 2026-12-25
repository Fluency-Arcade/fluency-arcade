import { Pressable, StyleSheet } from "react-native";

import { PixelArt } from "@/components/ui/PixelArt";
import { usePlaySound } from "@/features/sound/usePlaySound";
import { colors } from "@/theme/theme";

import { ARROW_SLOP, BOARD_SIZES, STEP_ROWS } from "./boardArt";

/** A cycling row's ◂ or ▸ (`delta`), 36 square; disabled while the row is off. */
export function StepButton({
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
      hitSlop={ARROW_SLOP}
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
