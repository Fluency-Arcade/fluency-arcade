import { Image, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelArt } from "@/components/ui/PixelArt";
import { Stik } from "@/features/coach/Stik";
import { WordbieSprite } from "@/features/wordbies/Sprite";
import type { AppArcadeGame } from "@/game/minigames/mobileMinigames";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import graveyard from "../../../assets/brand/wordbies/graveyard.png";
import { GAME_ICONS } from "./gameIcons";

/** The ground every window stands on, from its bottom edge. */
const GROUND = 26;

/** An ARCADE card's picture: Wordbies' graveyard, or the game's icon on a card. */
export function GameArt({ game }: { game: AppArcadeGame }) {
  return game === "wordbies" ? <WordbiesWindow /> : <IconWindow game={game} />;
}

/** Wordbies' window: the graveyard, Stik idling and a Wordbie walking in place with its word. */
function WordbiesWindow() {
  const t = useTranslations();
  const reduceMotion = useReduceMotion();

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.window, styles.night]}
    >
      <Image source={graveyard} style={styles.graveyard} />
      <Stik pose="idle" still={reduceMotion} style={styles.stik} />
      <View style={styles.walker}>
        <View style={styles.tagSlot}>
          <Text style={styles.tag}>{t("arcadePage.sceneWord")}</Text>
        </View>
        <WordbieSprite still={reduceMotion} />
      </View>
    </View>
  );
}

/** A minigame's window: its icon on a raised card, on the dark screen. */
function IconWindow({ game }: { game: Exclude<AppArcadeGame, "wordbies"> }) {
  const icon = GAME_ICONS[game];

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.window, styles.games]}
    >
      <View style={styles.ground} />
      <View style={styles.cards}>
        <View style={styles.card}>
          <View>
            <PixelArt rows={icon.main} px={6} color={colors.ink} />
            <View style={StyleSheet.absoluteFill}>
              <PixelArt rows={icon.second} px={6} color={colors.rival} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  window: {
    height: 150,
    overflow: "hidden",
    borderWidth: BORDER,
    borderColor: colors.night,
  },
  night: { backgroundColor: colors.night },
  graveyard: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: 768,
    height: 240,
  },
  stik: { position: "absolute", bottom: GROUND, left: 6 },
  walker: { position: "absolute", bottom: GROUND, left: 120 },
  // Centres the tag over the Wordbie, whatever its width.
  tagSlot: {
    position: "absolute",
    bottom: 86,
    left: -40,
    right: -40,
    alignItems: "center",
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    fontFamily: fonts.words,
    fontSize: 18,
    lineHeight: 21,
    color: colors.ink,
    backgroundColor: colors.board,
    borderWidth: 3,
    borderColor: colors.night,
    boxShadow: pixelShadow(3, colors.night),
  },
  games: { backgroundColor: colors.screen },
  ground: {
    position: "absolute",
    right: 0,
    bottom: 0,
    left: 0,
    height: GROUND,
    backgroundColor: colors.night,
  },
  cards: {
    position: "absolute",
    right: 0,
    bottom: GROUND,
    left: 0,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 6,
  },
  card: {
    alignItems: "center",
    justifyContent: "center",
    width: 96,
    height: 84,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(4),
  },
});
