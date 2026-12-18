import { StyleSheet } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";

/** The ready screen's START, in a duel's board and an arcade game's ready layer alike. */
export function StartButton({ onPress }: { onPress: () => void }) {
  const t = useTranslations();

  return (
    <PixelButton
      label={t("start")}
      onPress={onPress}
      style={styles.start}
      labelStyle={styles.startLabel}
    />
  );
}

const styles = StyleSheet.create({
  // Not full-width: the button is as wide as its word needs.
  start: { minWidth: 180, minHeight: 60 },
  startLabel: { fontSize: 28, letterSpacing: 3 },
});
