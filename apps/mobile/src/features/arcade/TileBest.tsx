import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import type { AppArcadeGame } from "@/game/minigames/mobileMinigames";
import { colors, fonts } from "@/theme/theme";

import { bestPlate } from "./arcadeCards";
import { TILE_TEXT_MAX_SCALE } from "./tileSizes";

/**
 * An ARCADE tile's BEST: its number over its label at the right, or on one
 * line with it (`inline`). Unseen until the best loads, if it can't be read
 * and on a dimmed tile, so its room is kept and nothing moves (#1331).
 */
export function TileBest({
  game,
  best,
  inline,
}: {
  game: AppArcadeGame;
  best: number | undefined;
  inline: boolean;
}) {
  const t = useTranslations();
  const plate = bestPlate(game, best ?? 0);

  return (
    <View
      style={[
        styles.best,
        inline && styles.inline,
        best === undefined && styles.unseen,
      ]}
    >
      <Text maxFontSizeMultiplier={TILE_TEXT_MAX_SCALE} style={styles.score}>
        {plate.score}
      </Text>
      <Text maxFontSizeMultiplier={TILE_TEXT_MAX_SCALE} style={styles.label}>
        {t(plate.wpm ? "arcadePage.bestUnit" : "arcadePage.best")}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  best: { alignItems: "flex-end", gap: 2 },
  inline: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "flex-end",
    gap: 6,
  },
  unseen: { opacity: 0 },
  score: {
    fontFamily: fonts.pixelBold,
    fontSize: 15,
    lineHeight: 15,
    letterSpacing: 1,
    color: colors.board,
  },
  label: {
    fontFamily: fonts.pixel,
    fontSize: 9,
    lineHeight: 9,
    letterSpacing: 1,
    color: colors.line,
  },
});
