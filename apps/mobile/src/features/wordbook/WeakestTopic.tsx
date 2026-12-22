import type { WeakTopic } from "@fluency-arcade/core/features/wordbook/weakestTopic";
import { useFocusEffect, useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { useInFlight } from "@/lib/useInFlight";
import { colors, fonts } from "@/theme/theme";

import { boardStyles } from "./boardStyles";
import { focusStyles } from "./focusStyles";

/** WEAKEST TOPIC, as the web's (#1033): the topic's name over its SOLID words, and PLAY, which opens Wordbies on it. */
export function WeakestTopic({
  weak: { topic, solid, total },
}: {
  weak: WeakTopic;
}) {
  const t = useTranslations();
  const router = useRouter();
  const name = t(`topics.names.${topic}`);
  // One run a press: a double tap would push Wordbies twice.
  const opening = useInFlight<true>();

  // Back on the Wordbook, PLAY opens Wordbies again.
  useFocusEffect(opening.stop);

  return (
    <View style={focusStyles.part}>
      <Text accessibilityRole="header" style={boardStyles.caption}>
        {t("wordbook.focus.weakTopicTitle")}
      </Text>
      <View style={focusStyles.weakRow}>
        <View style={focusStyles.weakTopic}>
          <Text numberOfLines={2} style={styles.name}>
            {name}
          </Text>
          <Text style={styles.solid}>
            {t("wordbook.focus.weakTopicSolid", { solid, total })}
          </Text>
        </View>
        <PixelButton
          label={t("wordbook.play")}
          accessibilityLabel={t("wordbook.focus.weakTopicPlayAria", {
            name: name.toLowerCase(),
          })}
          onPress={() => {
            if (opening.start(true)) {
              router.push({ pathname: "/wordbies", params: { topic } });
            }
          }}
          style={[focusStyles.action, styles.play]}
          labelStyle={focusStyles.actionLabel}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  play: { flexShrink: 0, alignSelf: "center" },
  // Up to two lines, which the row keeps room for, so a long name fits on a 320dp phone.
  name: {
    fontFamily: fonts.pixelBold,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 1,
    color: colors.ink,
  },
  solid: {
    fontFamily: fonts.pixel,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 1,
    color: colors.muted,
  },
});
