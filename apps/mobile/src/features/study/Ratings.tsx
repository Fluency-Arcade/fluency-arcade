import {
  type ComeBack,
  comeBackIn,
} from "@fluency-arcade/core/features/study/comeBack";
import {
  sessionComeBackTimes,
  type StudyCard,
  type StudySession,
} from "@fluency-arcade/core/features/study/flashcards";
import {
  type CardRating,
  RATINGS,
} from "@fluency-arcade/core/game/fsrs/cardOf";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { colors } from "@/theme/theme";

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
  const now = new Date(flippedAt);
  const times = sessionComeBackTimes(card, session, now);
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
          <PixelButton
            key={rating}
            label={name}
            detail={when}
            accessibilityLabel={`${name}, ${when}`}
            onPress={() => onRate(rating)}
            style={[styles.rate, { backgroundColor: RATING_COLORS[rating] }]}
            labelStyle={styles.name}
          />
        );
      })}
    </View>
  );
}

/**
 * The ratings' room under a card's front: the four, unseen, with `children`
 * (FLIP) centred over them, so the card keeps its size on FLIP at any text
 * size (#1306).
 */
export function RatingsRoom({ children }: { children: ReactNode }) {
  const t = useTranslations();

  return (
    <View>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.ratings, styles.unseen]}
      >
        {RATINGS.map((rating) => (
          <PixelButton
            key={rating}
            label={t(`study.ratings.${rating}`)}
            detail={t("study.comeBack.soon")}
            onPress={() => undefined}
            style={styles.rate}
            labelStyle={styles.name}
          />
        ))}
      </View>
      <View style={styles.over}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  unseen: { opacity: 0 },
  over: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  ratings: { flexDirection: "row", gap: 10 },
  rate: { flex: 1, gap: 4, minHeight: 64, paddingHorizontal: 4 },
  name: { fontSize: 14, letterSpacing: 1 },
});
