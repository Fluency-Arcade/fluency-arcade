import type { Breakdown } from "@fluency-arcade/core/features/progress-page/breakdown";
import type { ProgressWindow } from "@fluency-arcade/core/features/progress-page/progressSeries";
import { getPackShell } from "@fluency-arcade/core/packs/index";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { Screen } from "@/components/Screen";
import { PixelButton } from "@/components/ui/PixelButton";
import { LoadFailed } from "@/features/wordbook/Messages";
import { Panel } from "@/features/wordbook/Panel";
import { progressQuery } from "@/features/wordbook/wordbookQueries";
import { wordbookStyles } from "@/features/wordbook/wordbookStyles";
import { goBack } from "@/lib/goBack";

import { BreakdownTable } from "./BreakdownTable";
import { ProgressView } from "./ProgressView";

/**
 * The window's charts: its own skeleton until they are read (a new window
 * never shows the last one's), the load-failed line with RETRY if the
 * read fails.
 */
function Charts({
  packId,
  window,
}: {
  packId: string;
  window: ProgressWindow;
}) {
  const t = useTranslations();
  const { data, isError, refetch } = useQuery(progressQuery(packId, window));
  const language = getPackShell(packId).meta.target.name;

  if (data) {
    return <ProgressView language={language} window={window} progress={data} />;
  }

  return isError ? (
    <Panel>
      <LoadFailed
        text={t("progressPage.loadFailed")}
        onRetry={() => void refetch()}
      />
    </Panel>
  ) : (
    <>
      <Text
        accessibilityRole="text"
        accessibilityLiveRegion="polite"
        style={styles.status}
      >
        {t("progressPage.loading")}
      </Text>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
      >
        <ProgressView language={language} window={window} progress={null} />
      </View>
    </>
  );
}

/**
 * The Progress page (#606, round 53 option D's phone boards): BACK to the
 * Wordbook and the title strip over the window's charts and BREAKDOWN
 * (#1055), in one scroll; each reads on its own, so a new breakdown keeps
 * the charts.
 */
export function ProgressPage({
  packId,
  window,
  by,
}: {
  packId: string;
  window: ProgressWindow;
  by: Breakdown;
}) {
  const t = useTranslations();
  const router = useRouter();

  return (
    <Screen>
      <ScrollView>
        <View style={wordbookStyles.page}>
          <View style={wordbookStyles.bar}>
            <PixelButton
              variant="quiet"
              label="<"
              accessibilityLabel={t("nav.backAria")}
              onPress={() => goBack(router, "/wordbook")}
              style={wordbookStyles.back}
            />
          </View>
          <Text accessibilityRole="header" style={wordbookStyles.title}>
            {t("progressPage.title")}
          </Text>
          <View style={styles.parts}>
            <Charts packId={packId} window={window} />
            <BreakdownTable packId={packId} window={window} by={by} />
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // With the charts' own 8 under them, the gap between their cards.
  parts: { gap: 20 },
  // Read out, not shown: the blocks are what a sighted player sees.
  status: { position: "absolute", width: 1, height: 1, opacity: 0 },
});
