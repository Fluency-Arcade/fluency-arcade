import {
  type ComeBack,
  comeBackIn,
} from "@fluency-arcade/core/features/study/comeBack";
import type {
  StudyCard,
  StudySession,
} from "@fluency-arcade/core/features/study/flashcards";
import {
  type CardRating,
  comeBackTimes,
  RATINGS,
} from "@fluency-arcade/core/game/fsrs/cardOf";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { usePlaySound } from "@/features/sound/usePlaySound";
import { colors, fonts, pixelShadow } from "@/theme/theme";

/** Each rating's colour, as the web's session styles give them. */
export const RATING_COLORS = {
  again: colors.rival,
  hard: colors.line,
  good: colors.player,
  easy: colors.accent,
} as const satisfies Record<CardRating, string>;

/**
 * The four ratings under a flipped card, each with when the card would come
 * back: FSRS's own preview from the card's answers so far, this session's
 * included, as of the flip. No key numbers: a phone has no keys for them.
 */
export function Ratings({
  card,
  session,
  flippedAt,
  onRate,
}: {
  card: StudyCard;
  session: StudySession;
  flippedAt: number;
  onRate: (rating: CardRating) => void;
}) {
  const t = useTranslations();
  const playSound = usePlaySound();
  const now = new Date(flippedAt);
  const times = comeBackTimes(
    [
      ...card.answers,
      ...session.ratings
        .filter((r) => r.itemId === card.itemId)
        .map((r) => ({
          at: new Date(r.at),
          right: r.rating !== "again",
          rating: r.rating,
        })),
    ],
    now,
  );
  const comeBack = (when: ComeBack) =>
    when.unit === "soon"
      ? t("study.comeBack.soon")
      : t(`study.comeBack.${when.unit}`, { n: when.n });

  return (
    <View style={styles.ratings}>
      {RATINGS.map((rating) => {
        const when = comeBack(
          comeBackIn(times[rating].getTime() - now.getTime()),
        );
        const name = t(`study.ratings.${rating}`);

        return (
          <Pressable
            key={rating}
            accessibilityRole="button"
            accessibilityLabel={`${name}, ${when}`}
            onPress={() => {
              playSound("click");
              onRate(rating);
            }}
            style={({ pressed }) => [
              styles.rate,
              { backgroundColor: RATING_COLORS[rating] },
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.when}>{when}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  ratings: { flexDirection: "row", gap: 10 },
  rate: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    minHeight: 64,
    justifyContent: "center",
    paddingVertical: 8,
    boxShadow: pixelShadow(4),
  },
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
  name: {
    fontFamily: fonts.pixelBold,
    fontSize: 14,
    letterSpacing: 1,
    color: colors.ink,
  },
  when: { fontFamily: fonts.pixel, fontSize: 12, color: colors.ink },
});
