import { levelNudge } from "@fluency-arcade/core/features/level-check/levelCheck";
import { useEffect, useEffectEvent, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { useSettings } from "@/features/settings/SettingsProvider";
import type { AppArcadeGame } from "@/game/minigames/mobileMinigames";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/**
 * TOO EASY? or TOUGH ONE? under an arcade game over's result (board
 * Lv59Adjust), in the first games after a level check (#792, the web's
 * #769): each such game over takes one from the count, and offers a move
 * when the game had enough rounds and was easy or tough enough. Moving
 * sets the difficulty of `game`, the one just played; STAY just closes it.
 * Never changes anything without a tap.
 */
export function LevelNudge({
  game,
  rounds,
  right,
}: {
  game: AppArcadeGame;
  rounds: number;
  right: number;
}) {
  const t = useTranslations();
  const { levelNudges, difficultyFor, setGameDifficulty, setLevelNudges } =
    useSettings();
  // The count and difficulty as this game over opened: the game is judged
  // at the difficulty it was played at, and takes one game from the count once.
  const [opened] = useState(() => ({
    left: levelNudges,
    difficulty: difficultyFor(game),
  }));
  const [closed, setClosed] = useState(false);
  const spend = useEffectEvent(() => {
    setLevelNudges(opened.left - 1);
  });

  useEffect(() => {
    // Setting the same count again (React's second run in development) changes nothing.
    if (opened.left > 0) {
      spend();
    }
  }, [opened]);

  const nudge =
    opened.left > 0 && !closed
      ? levelNudge(rounds, right, opened.difficulty)
      : null;

  if (!nudge) {
    return null;
  }

  const names = {
    difficulty: t(`difficulty.names.${opened.difficulty}`),
    to: t(`difficulty.names.${nudge.to}`),
  };
  const up = nudge.move === "up";

  return (
    <View style={[styles.nudge, up ? styles.up : styles.down]}>
      <Text accessibilityRole="header" style={styles.title}>
        {t(up ? "levelNudge.upTitle" : "levelNudge.downTitle")}
      </Text>
      <Text style={styles.line}>
        {t(up ? "levelNudge.upLine" : "levelNudge.downLine", {
          ...names,
          right,
          rounds,
        })}
      </Text>
      <View style={styles.actions}>
        <PixelButton
          label={t(up ? "levelNudge.moveUp" : "levelNudge.tryLower", names)}
          onPress={() => {
            setGameDifficulty(game, nudge.to);
            setClosed(true);
          }}
          style={styles.action}
          labelStyle={styles.actionLabel}
        />
        <PixelButton
          variant="quiet"
          label={t("levelNudge.stay", names)}
          onPress={() => setClosed(true)}
          style={[styles.action, styles.stay]}
          labelStyle={[styles.actionLabel, styles.stayLabel]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  nudge: {
    gap: 12,
    paddingHorizontal: 24,
    paddingVertical: 20,
    // Room for the shadow.
    marginRight: 8,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
  },
  up: { boxShadow: pixelShadow(8, colors.accent) },
  down: { boxShadow: pixelShadow(8, colors.player) },
  title: {
    fontFamily: fonts.pixelBold,
    fontSize: 17,
    letterSpacing: 3,
    color: colors.ink,
  },
  line: {
    fontFamily: fonts.words,
    fontSize: 17,
    lineHeight: 24,
    color: colors.softInk,
  },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  action: { minHeight: 52, paddingHorizontal: 22 },
  actionLabel: { fontSize: 17 },
  stay: { borderColor: colors.ink },
  stayLabel: { fontFamily: fonts.pixelBold, color: colors.ink },
});
