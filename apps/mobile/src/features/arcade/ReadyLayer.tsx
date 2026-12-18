import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { READY_INSET } from "@/theme/theme";

/**
 * An arcade game's ready screen (#881, the web's #859, boards Rd65AU*Phone):
 * START and its row (`settings`, the game's `ReadyChips`) in one layer over
 * the board, inset by the tallest HUD band and the tallest answer area of
 * the arcade games, with room above and below in a 1 : 4 ratio, so START
 * sits about a fifth of the way down the scene, in the same spot in each.
 * A child of `DuelFrame`, laid over the board's own parts.
 */
export function ReadyLayer({
  onStart,
  settings,
}: {
  onStart: () => void;
  settings: ReactNode;
}) {
  const t = useTranslations();

  return (
    <View pointerEvents="box-none" style={styles.layer}>
      <View style={styles.above} />
      <View style={styles.ready}>
        <PixelButton
          label={t("start")}
          onPress={onStart}
          style={styles.start}
          labelStyle={styles.startLabel}
        />
        {settings}
      </View>
      <View style={styles.below} />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: "absolute",
    top: READY_INSET.top,
    right: 0,
    bottom: READY_INSET.bottom,
    left: 0,
    // Over the scene and its walkers.
    zIndex: 5,
  },
  above: { flex: 1 },
  below: { flex: 4 },
  // Room between START and the row under it.
  ready: { alignItems: "center", gap: 22 },
  // Not full-width: the button is as wide as its word needs.
  start: { minWidth: 180, minHeight: 60 },
  startLabel: { fontSize: 28, letterSpacing: 3 },
});
