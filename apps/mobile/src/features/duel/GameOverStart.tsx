import type { MissedSet } from "@fluency-arcade/core/features/study/missedLink";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { StudyMissedButton } from "@/features/study/StudyMissedButton";

/**
 * A game over's START, and under it STUDY MISSED (N) after a run with
 * misses (round 70 option A, boards Sm70A-AvPhone and Sm70A-WbPhone): at
 * START's width and a shorter height, so the two stand as one block.
 */
export function GameOverStart({
  missed,
  onStart,
}: {
  missed: MissedSet;
  onStart: () => void;
}) {
  const t = useTranslations();

  return (
    <View style={styles.actions}>
      <PixelButton label={t("start")} onPress={onStart} style={styles.start} />
      <StudyMissedButton missed={missed} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Not full-width: the block is as wide as its widest button's words need.
  actions: { alignSelf: "center", gap: 12, marginTop: 10 },
  start: { minHeight: 52 },
});
