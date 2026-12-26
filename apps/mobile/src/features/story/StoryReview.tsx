import {
  lineOfPrompt,
  youLineNumber,
} from "@fluency-arcade/core/features/story/scenes";
import { type DuelState, missesOf } from "@fluency-arcade/core/game/duel";
import { langText } from "@fluency-arcade/core/game/types";
import type { LanguagePack, Scene } from "@fluency-arcade/core/packs/types";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { BORDER, colors, fonts } from "@/theme/theme";

/** TO REVIEW: each line missed, in the target language and English, with the answer given struck through. */
export function StoryReview({
  state,
  scene,
  pack,
}: {
  state: DuelState;
  scene: Scene;
  pack: LanguagePack;
}) {
  const t = useTranslations();
  const misses = missesOf(state.rounds);
  const { target } = pack.meta;

  if (misses.length === 0) {
    return null;
  }

  return (
    <View style={styles.review}>
      <Text accessibilityRole="header" style={styles.label}>
        {t("story.over.toReview")}
      </Text>
      {misses.map((miss) => {
        const line = scene.lines[lineOfPrompt(miss.round.promptId)];

        return (
          <View key={miss.round.promptId} style={styles.row}>
            <Text style={styles.label}>
              {t("story.over.line", {
                n: youLineNumber(scene, miss.round.promptId),
              })}
            </Text>
            <LangText t={langText(target, line.target)} style={styles.target} />
            <Text style={styles.base}>{line.base}</Text>
            {miss.reason === "timeout" ? (
              <Text style={styles.given}>{t("story.over.timedOut")}</Text>
            ) : (
              miss.given != null && (
                <LangText
                  t={langText(target, miss.given)}
                  accessibilityLabel={`${t("story.over.youSaid")} ${miss.given}`}
                  style={[styles.given, styles.struck]}
                />
              )
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    letterSpacing: 2,
    color: colors.muted,
  },
  review: { gap: 10 },
  row: {
    gap: 4,
    paddingTop: 10,
    borderTopWidth: BORDER,
    borderColor: colors.track,
  },
  target: { fontSize: 20, color: colors.ink },
  base: { fontFamily: fonts.words, fontSize: 15, color: colors.softInk },
  given: { fontFamily: fonts.words, fontSize: 15, color: colors.wrongInk },
  struck: { textDecorationLine: "line-through" },
});
