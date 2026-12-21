import { Image, StyleSheet } from "react-native";

import type { AppArcadeGame } from "@/game/minigames/mobileMinigames";
import { colors } from "@/theme/theme";

import danceOff from "../../../assets/brand/arcade/dance-off.png";
import numbers from "../../../assets/brand/arcade/numbers.png";
import typingRace from "../../../assets/brand/arcade/typing-race.png";
import wordbies from "../../../assets/brand/arcade/wordbies.png";

/**
 * Each game's scene from the web's card art (`apps/web/public/brand/arcade/
 * cards.png`, 128 × 72 art pixels each, board Ar64BPhone), scaled up in
 * whole pixels for each screen density so it stays sharp.
 */
const ART = {
  wordbies,
  "typing-race": typingRace,
  listening: danceOff,
  numbers,
} satisfies Record<AppArcadeGame, number>;

/** An ARCADE card's picture: the game's scene, as wide as the card. */
export function GameArt({ game }: { game: AppArcadeGame }) {
  return (
    <Image
      source={ART[game]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.art}
    />
  );
}

const styles = StyleSheet.create({
  art: {
    width: "100%",
    height: undefined,
    aspectRatio: 128 / 72,
    borderWidth: 4,
    borderColor: colors.night,
  },
});
