import type { ReactNode } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useTranslations } from "use-intl";

import { PixelArt } from "@/components/ui/PixelArt";
import { SoundButton } from "@/features/sound/SoundButton";
import { keyframes } from "@/lib/pixelSteps";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useSpriteClock } from "@/lib/useSpriteClock";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/** BACK's pixel `<`, the web's 4 × 7 chevron. */
const CHEVRON = [
  "0001",
  "0010",
  "0100",
  "1000",
  "0100",
  "0010",
  "0001",
] as const;

/** The web's `boardJolt`: 360 ms, side to side and settling from 75%. */
const JOLT = {
  ms: 360,
  ...keyframes([0, 0.12, 0.25, 0.37, 0.5, 0.62, 0.75, 1]),
};
const JOLT_X = [0, -10, 10, -8, 8, -4, 0, 0];

/**
 * The frame every game plays in: BACK to the ARCADE list and the
 * sound button in the bar above the board, both frameless lilac glyphs
 * (round 54, option A's, as the app duel board draws BACK: the `<` alone), and the game's name on a plate set into the board's top edge. The
 * board shrinks to stay above the keyboard. `backLabel` names where BACK
 * goes for screen readers, the menu unless told. `status` sits in the bar
 * beside the sound button (the daily quiz's "3 / 5"). The board jolts on
 * each new `jolt` (the game's `hurtKey`), still with Reduce Motion.
 */
export function DuelFrame({
  name,
  onBack,
  backLabel,
  status,
  jolt = 0,
  children,
}: {
  name: string;
  onBack: () => void;
  backLabel?: string;
  status?: ReactNode;
  jolt?: number;
  children: ReactNode;
}) {
  const reduceMotion = useReduceMotion();
  const clock = useSpriteClock({
    ms: JOLT.ms,
    easing: JOLT.easing,
    still: reduceMotion || jolt === 0,
    once: true,
    replay: jolt,
    rest: "end",
  });
  const translateX = clock.interpolate({
    inputRange: JOLT.inputRange,
    outputRange: JOLT_X,
  });

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.fill}>
      <FrameBar onBack={onBack} backLabel={backLabel} status={status} />
      <Animated.View style={[styles.board, { transform: [{ translateX }] }]}>
        <Text accessibilityRole="header" style={styles.namePlate}>
          {name.toUpperCase()}
        </Text>
        {children}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

/**
 * The game bar: BACK's frameless `<`, then `lead` beside it (the daily
 * learn screen's DAILY strip), `status` at the right, and the sound button.
 */
export function FrameBar({
  onBack,
  backLabel,
  lead,
  status,
}: {
  onBack: () => void;
  backLabel?: string;
  lead?: ReactNode;
  status?: ReactNode;
}) {
  const t = useTranslations();

  return (
    <View style={styles.bar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={backLabel ?? t("menuAria")}
        onPress={onBack}
        style={styles.back}
      >
        {({ pressed }) => (
          <PixelArt
            rows={CHEVRON}
            px={2}
            color={pressed ? colors.accent : colors.line}
          />
        )}
      </Pressable>
      {lead}
      <View style={styles.status}>{status}</View>
      <SoundButton frameless />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, gap: 14 },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    // In line with the board's right edge, clear of its shadow.
    marginRight: 8,
  },
  status: { flex: 1, alignItems: "flex-end" },
  back: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 44,
    minHeight: 44,
  },
  board: {
    flex: 1,
    // Room for the board's shadow.
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(8),
  },
  // The game's name on a dark plate set into the board's top edge.
  namePlate: {
    position: "absolute",
    top: -BORDER,
    alignSelf: "center",
    zIndex: 1,
    paddingHorizontal: 17,
    paddingTop: 5,
    paddingBottom: 3,
    fontFamily: fonts.pixelBold,
    fontSize: 16,
    letterSpacing: 2,
    color: colors.board,
    backgroundColor: colors.ink,
  },
});
