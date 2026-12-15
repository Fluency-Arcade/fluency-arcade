import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelArt } from "@/components/ui/PixelArt";
import type { AppArcadeGame } from "@/game/minigames/mobileMinigames";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { bestPlate } from "./arcadeCards";
import { GameArt } from "./GameArt";

/** PLAY's 3 × 5 chevron. */
const CHEVRON_ROWS = ["100", "010", "001", "010", "100"] as const;

/**
 * One game's card on the ARCADE list (round 64 option B, `Ar64BPhone`): its
 * picture, name and line, an account's BEST, and PLAY. `note` dims it, says
 * why under the line, and it opens nothing (no voice for Listening).
 */
export function ArcadeCard({
  game,
  name,
  line,
  best,
  note,
  onPress,
}: {
  game: AppArcadeGame;
  name: string;
  line: string;
  /** Undefined until it loads, and for a guest: no plate. */
  best: number | undefined;
  note: string | null;
  onPress: () => void;
}) {
  const t = useTranslations();
  const plate = bestPlate(game, best);
  const off = note != null;
  const body = (
    <>
      <GameArt game={game} />
      <Text style={styles.name}>{name.toUpperCase()}</Text>
      <Text style={styles.line}>{line}</Text>
      {off && <Text style={styles.note}>{note}</Text>}
      <View style={styles.foot}>
        <View style={styles.best}>
          {plate && (
            <>
              <Text style={styles.bestNum}>{plate.score}</Text>
              <Text style={styles.bestLabel}>
                {t(plate.wpm ? "arcadePage.bestWpm" : "arcadePage.best")}
              </Text>
            </>
          )}
        </View>
        {!off && (
          <View style={styles.play}>
            <Text style={styles.playText}>{t("arcadePage.play")}</Text>
            <PixelArt rows={CHEVRON_ROWS} px={4} color={colors.accent} />
          </View>
        )}
      </View>
    </>
  );

  if (off) {
    return (
      <View
        accessible
        accessibilityLabel={`${name}. ${line} ${note}`}
        accessibilityState={{ disabled: true }}
        style={[styles.card, styles.off]}
      >
        {body}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}. ${line}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
    padding: 14,
    backgroundColor: colors.tile,
    borderWidth: BORDER,
    borderColor: colors.muted,
    boxShadow: pixelShadow(6),
  },
  // No voice: dimmed, in place.
  off: { opacity: 0.5 },
  // Pressed in: the card moves onto its shadow.
  pressed: {
    borderColor: colors.accent,
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  name: {
    marginTop: 4,
    fontFamily: fonts.pixelBold,
    fontSize: 20,
    letterSpacing: 3,
    color: colors.board,
  },
  line: {
    fontFamily: fonts.words,
    fontSize: 15,
    lineHeight: 21,
    color: colors.line,
  },
  note: {
    fontFamily: fonts.words,
    fontSize: 15,
    lineHeight: 21,
    color: colors.accent,
  },
  foot: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    minHeight: 36,
  },
  best: { gap: 3 },
  bestNum: {
    fontFamily: fonts.pixelBold,
    fontSize: 20,
    lineHeight: 20,
    color: colors.board,
  },
  bestLabel: {
    fontFamily: fonts.pixel,
    fontSize: 10,
    lineHeight: 10,
    letterSpacing: 2,
    color: colors.line,
  },
  play: { flexDirection: "row", alignItems: "center", gap: 10 },
  playText: {
    fontFamily: fonts.pixelBold,
    fontSize: 18,
    letterSpacing: 2,
    color: colors.accent,
  },
});
