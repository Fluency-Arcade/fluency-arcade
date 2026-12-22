import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useFocusEffect, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { useInFlight } from "@/lib/useInFlight";
import { colors, fonts } from "@/theme/theme";

import { StatsKey } from "./StatsKey";

/** An opened row's footer, the web card's: its charts' key, and MORE › on the right, which opens the word's stats page. */
export function CardFoot({
  pack,
  itemId,
  chartKey,
}: {
  pack: LanguagePack;
  itemId: string;
  /** Whether BY GAME shows, whose charts the key reads. */
  chartKey: boolean;
}) {
  const t = useTranslations();
  const router = useRouter();
  // One page a press: a double tap would push it twice.
  const opening = useInFlight<true>();

  // Back on the Wordbook, MORE › opens the page again.
  useFocusEffect(opening.stop);

  return (
    <View style={styles.foot}>
      {chartKey && <StatsKey />}
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={t("wordStats.moreAria")}
        hitSlop={12}
        onPress={() => {
          if (opening.start(true)) {
            router.push({
              pathname: "/wordbook/[itemId]",
              params: { itemId, pack: pack.meta.id },
            });
          }
        }}
        style={styles.more}
      >
        <Text style={styles.moreText}>{t("wordStats.more")} ›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  foot: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 16,
    rowGap: 8,
  },
  more: { marginLeft: "auto" },
  moreText: {
    fontFamily: fonts.pixelBold,
    fontSize: 12,
    letterSpacing: 2,
    color: colors.ink,
  },
});
