import { RULES } from "@fluency-arcade/core/config/game";
import { type DuelState, padScore } from "@fluency-arcade/core/game/duel";
import { type ReactNode, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { HeartRow } from "@/components/ui/HeartRow";
import { DailyProgress } from "@/features/daily/DailySquares";
import { keyframes } from "@/lib/pixelSteps";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useSpriteClock } from "@/lib/useSpriteClock";
import { colors, fonts } from "@/theme/theme";

import { StageProgress } from "./StageProgress";

/**
 * Top of the board: your hearts, the score, and stage progress underneath (a
 * daily challenge's squares, or `progress`, instead). An `arcade` game with
 * a scene (Ticket office, Dance-off) has no stage bar: its stage is named
 * over the score. A game with `combo` (Ticket office) has its combo beside
 * the score, its points shown in the scene.
 */
export function Hud({
  state,
  progress,
  arcade = false,
  combo = false,
}: {
  state: DuelState;
  /** In the stage bar's place: a story game's line squares. */
  progress?: ReactNode;
  arcade?: boolean;
  combo?: boolean;
}) {
  const t = useTranslations();
  const { hearts, maxHearts, outcome, phase, score, hurtKey, fxKey } = state;
  const daily = state.dailyTotal != null;
  // The points just scored, shown beside the score while the outcome holds.
  const scored =
    phase === "resolving" && outcome?.reason === "correct"
      ? outcome.points + (outcome.stageCleared ? RULES.stageBonus : 0)
      : null;

  return (
    <>
      <View style={styles.hud}>
        {/* A daily challenge has no hearts of yours (round 45, option A). */}
        {!daily && (
          <>
            <Text style={styles.you}>{t("you")}</Text>
            <HeartRow
              count={hearts.you}
              max={maxHearts}
              // The heart that just broke is the first empty one of your row.
              breakingIndex={hurtKey ? hearts.you : null}
              fxKey={hurtKey}
              label={t("heartsAria", {
                who: t("you"),
                n: hearts.you,
                max: maxHearts,
              })}
            />
          </>
        )}
        <View style={styles.scoreBox}>
          {daily && <Text style={styles.best}>{t("daily.tag")}</Text>}
          {state.practice && (
            <Text style={styles.best}>{t("practice.tag")}</Text>
          )}
          <BestLine state={state} arcade={arcade} />
          <View style={styles.scoreRow}>
            {combo && state.combo > 1 && (
              <Text
                accessibilityLabel={t("arcade.comboAria", { n: state.combo })}
                style={styles.combo}
              >
                {t("arcade.combo", { n: state.combo })}
              </Text>
            )}
            {!combo && scored != null && (
              <PointsTag
                key={fxKey}
                label={t("pointsLabel", { points: scored })}
              />
            )}
            <Text
              accessibilityLabel={`${t("score")} ${score}`}
              style={styles.score}
            >
              {padScore(score)}
            </Text>
          </View>
        </View>
      </View>
      {!arcade &&
        (progress ??
          (daily ? (
            <DailyProgress state={state} />
          ) : (
            <StageProgress state={state} />
          )))}
    </>
  );
}

/** Over the score: the account's best once read, an arcade game's stage before it. */
function BestLine({ state, arcade }: { state: DuelState; arcade: boolean }) {
  const t = useTranslations();
  // A narrow phone has no room for STAGE and BEST on one line: once it wraps, each gets its own.
  const [stacked, setStacked] = useState(false);
  const best = state.best != null && t("best", { score: padScore(state.best) });
  const stage = t("arcade.stage", { stage: state.stage });

  if (arcade && stacked) {
    return (
      <>
        <Text style={styles.best}>{stage}</Text>
        {best && <Text style={styles.best}>{best}</Text>}
      </>
    );
  }

  if (arcade) {
    return (
      <Text
        style={styles.best}
        onTextLayout={(e) => {
          if (e.nativeEvent.lines.length > 1) {
            setStacked(true);
          }
        }}
      >
        {stage}
        {best && ` · ${best}`}
      </Text>
    );
  }

  return best && <Text style={styles.best}>{best}</Text>;
}

/** The web's `tagIn`: 240 ms, rising 8 points into view in 3 steps. */
const TAG_IN = { ms: 240, ...keyframes([0, 1], 3) };

/** The points just scored, arriving beside the score; mounted afresh for each outcome. */
function PointsTag({ label }: { label: string }) {
  const still = useReduceMotion();
  const clock = useSpriteClock({
    ms: TAG_IN.ms,
    easing: TAG_IN.easing,
    still,
    once: true,
    rest: "end",
  });
  const { inputRange } = TAG_IN;
  const arriving = {
    opacity: clock.interpolate({ inputRange, outputRange: [0, 1] }),
    transform: [
      { translateY: clock.interpolate({ inputRange, outputRange: [8, 0] }) },
    ],
  };

  return (
    <Animated.Text style={[styles.points, arriving]}>{label}</Animated.Text>
  );
}

const styles = StyleSheet.create({
  hud: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 10,
  },
  you: {
    fontFamily: fonts.pixelBold,
    fontSize: 18,
    letterSpacing: 1,
    color: colors.playerInk,
  },
  scoreBox: {
    flexShrink: 1,
    minWidth: 0,
    alignItems: "flex-end",
    marginLeft: "auto",
  },
  // The account's best score, over the score, once read.
  best: {
    fontFamily: fonts.pixel,
    fontSize: 13,
    letterSpacing: 1,
    color: colors.muted,
  },
  scoreRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  points: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    fontFamily: fonts.pixelBold,
    fontSize: 20,
    color: colors.ink,
    backgroundColor: colors.player,
  },
  // An arcade game's combo beside the score, from two right in a row.
  combo: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontFamily: fonts.pixelBold,
    fontSize: 14,
    color: colors.ink,
    backgroundColor: colors.accent,
  },
  score: {
    fontFamily: fonts.pixelBold,
    fontSize: 32,
    lineHeight: 34,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
