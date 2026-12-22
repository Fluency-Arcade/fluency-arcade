import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { colors, fonts } from "@/theme/theme";

import { MissCross } from "./LaneLine";

/** The speed lanes charts' key, the web's `StatsKey`: higher is slower, ✕ is a miss. */
export function StatsKey() {
  const t = useTranslations();

  return (
    <View style={styles.key}>
      <View style={styles.item}>
        <View style={styles.swatch} />
        <Text style={styles.text}>{t("wordStats.keySlower")}</Text>
      </View>
      <View style={styles.item}>
        <MissCross />
        <Text style={styles.text}>{t("wordStats.keyMissed")}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  key: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 16,
    rowGap: 6,
  },
  item: { flexDirection: "row", alignItems: "center", gap: 6 },
  swatch: { width: 11, height: 11, backgroundColor: colors.ink },
  text: {
    fontFamily: fonts.pixel,
    fontSize: 12,
    letterSpacing: 1,
    color: colors.muted,
  },
});
