import { secondsText } from "@fluency-arcade/core/features/wordbook/rowText";
import type { SlowWords } from "@fluency-arcade/core/features/wordbook/wordbook";
import { langText } from "@fluency-arcade/core/game/types";
import { findItem } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useFocusEffect, useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { PixelButton } from "@/components/ui/PixelButton";
import { useInFlight } from "@/lib/useInFlight";
import { fonts } from "@/theme/theme";

import { boardStyles } from "./boardStyles";
import { focusStyles } from "./focusStyles";
import { inLine } from "./MixedUp";

/** RIGHT BUT SLOW, as the web's (#1212, #1213): how many words are known but slow, over the slowest and its typical time, and STUDY, which opens study mode on them. */
export function RightButSlow({
  pack,
  slow: { count, slowest },
}: {
  pack: LanguagePack;
  slow: SlowWords;
}) {
  const t = useTranslations();
  const router = useRouter();
  // One push a press: a double tap would open study mode twice.
  const opening = useInFlight<true>();

  // Back on the Wordbook, STUDY opens study mode again.
  useFocusEffect(opening.stop);

  const item = findItem(pack, slowest.itemId);

  if (!item) {
    return null;
  }

  return (
    <View style={focusStyles.part}>
      <Text accessibilityRole="header" style={boardStyles.caption}>
        {t("wordbook.focus.slowTitle")}
      </Text>
      <View style={focusStyles.weakRow}>
        <View style={focusStyles.weakTopic}>
          <Text style={focusStyles.weakName}>
            {t("wordbook.focus.slowCount", { n: count })}
          </Text>
          <Text numberOfLines={2} style={focusStyles.weakSolid}>
            {t.rich("wordbook.focus.slowest", {
              word: () => (
                <LangText
                  t={inLine(langText(pack.meta.target, item.target))}
                  style={styles.word}
                />
              ),
              seconds: secondsText(slowest.typicalMs, t),
            })}
          </Text>
        </View>
        <PixelButton
          label={t("study.study")}
          accessibilityLabel={t("wordbook.focus.slowStudyAria", { n: count })}
          onPress={() => {
            if (opening.start(true)) {
              router.push({
                pathname: "/study/session",
                params: { deck: "slow" },
              });
            }
          }}
          style={[focusStyles.action, styles.study]}
          labelStyle={focusStyles.actionLabel}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  word: { fontFamily: fonts.words, letterSpacing: 0 },
  study: { flexShrink: 0, alignSelf: "center" },
});
