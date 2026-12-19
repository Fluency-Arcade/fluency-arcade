import {
  type ProgressWindow,
  WINDOWS,
} from "@fluency-arcade/core/features/progress-page/progressSeries";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { colors, fonts } from "@/theme/theme";

/**
 * The window switch (board Pg53D): 4 WEEKS, 3 MONTHS, ALL TIME, each
 * setting the screen's `window` route param, so the screen keeps it.
 */
export function WindowSwitch({ window }: { window: ProgressWindow }) {
  const t = useTranslations();
  const router = useRouter();

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={t("progressPage.windowLabel")}
      style={styles.switch}
    >
      {WINDOWS.map((w) => {
        const on = w === window;

        return (
          <Pressable
            key={w}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => router.setParams({ window: w })}
            style={[styles.option, on && styles.optionOn]}
          >
            <Text style={[styles.label, on && styles.labelOn]}>
              {t(`progressPage.windows.${w}`)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // The line colour shows between the options and round them.
  switch: {
    flexDirection: "row",
    gap: 3,
    backgroundColor: colors.line,
    borderWidth: 3,
    borderColor: colors.line,
  },
  option: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 40,
    paddingHorizontal: 8,
    backgroundColor: colors.screen,
  },
  optionOn: { backgroundColor: colors.player },
  label: {
    fontFamily: fonts.pixel,
    fontSize: 14,
    letterSpacing: 1,
    color: colors.board,
  },
  labelOn: { fontFamily: fonts.pixelBold, color: colors.ink },
});
