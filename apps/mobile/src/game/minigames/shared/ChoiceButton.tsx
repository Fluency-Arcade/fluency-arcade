import type { ChoiceMark } from "@fluency-arcade/core/game/minigames/shared/choiceMark";
import type { ComponentProps } from "react";
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { LangText } from "@/components/LangText";
import { useAnswerSizes } from "@/lib/useAnswerSizes";
import { BORDER, colors, pixelShadow } from "@/theme/theme";

/** Marks after an answer: the pick right or wrong, and the answer shown. */
const MARK_COLOR: Record<ChoiceMark, string> = {
  right: colors.player,
  wrong: colors.rival,
  reveal: colors.accent,
};

/**
 * One answer to pick, as the web's `ChoiceButton`: a pixel box with its
 * word, on its mark's colour once judged. Its word is shrunk to one line
 * (two with a reading) unless `fitted`, set to a size worked out to fit
 * (Dance-off's EASY), which wraps only between words. As tall as an
 * answer box (#1306).
 */
export function ChoiceButton({
  t,
  mark,
  disabled,
  onPress,
  fitted = false,
  style,
  textStyle,
}: {
  t: ComponentProps<typeof LangText>["t"];
  mark: ChoiceMark | undefined;
  disabled: boolean;
  onPress: () => void;
  fitted?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}) {
  const { height } = useAnswerSizes();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        { minHeight: height },
        style,
        mark && { backgroundColor: MARK_COLOR[mark] },
        pressed && styles.pressed,
      ]}
    >
      <LangText
        t={t}
        numberOfLines={fitted ? undefined : t.reading == null ? 1 : 2}
        adjustsFontSizeToFit={!fitted}
        style={[styles.text, textStyle]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choice: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(4, colors.ink),
  },
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
  text: { fontSize: 24, color: colors.ink, textAlign: "center" },
});
