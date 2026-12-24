import type { WeakTopic } from "@fluency-arcade/core/features/wordbook/weakestTopic";
import { useFocusEffect, useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { useInFlight } from "@/lib/useInFlight";

import { boardStyles } from "./boardStyles";
import { focusStyles } from "./focusStyles";

/** WEAKEST TOPIC, as the web's (#1033): the topic's name over its SOLID words, and STUDY, which opens study mode on it (#1245). */
export function WeakestTopic({
  weak: { topic, solid, total },
}: {
  weak: WeakTopic;
}) {
  const t = useTranslations();
  const router = useRouter();
  const name = t(`topics.names.${topic}`);
  // One push a press: a double tap would open study mode twice.
  const opening = useInFlight<true>();

  // Back on the Wordbook, STUDY opens study mode again.
  useFocusEffect(opening.stop);

  return (
    <View style={focusStyles.part}>
      <Text accessibilityRole="header" style={boardStyles.caption}>
        {t("wordbook.focus.weakTopicTitle")}
      </Text>
      <View style={focusStyles.weakRow}>
        <View style={focusStyles.weakTopic}>
          <Text numberOfLines={2} style={focusStyles.weakName}>
            {name}
          </Text>
          <Text style={focusStyles.weakSolid}>
            {t("wordbook.focus.weakTopicSolid", { solid, total })}
          </Text>
        </View>
        <PixelButton
          label={t("study.study")}
          accessibilityLabel={t("wordbook.focus.weakTopicStudyAria", {
            name: name.toLowerCase(),
          })}
          onPress={() => {
            if (opening.start(true)) {
              router.push({ pathname: "/study/session", params: { topic } });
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
});
