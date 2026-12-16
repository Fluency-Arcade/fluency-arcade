import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useTranslations } from "use-intl";

import { FindMyLevel } from "@/features/level-check/FindMyLevel";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/**
 * HOW TO PLAY for an arcade game, opened by its ? chip (#823): its steps,
 * numbered, then its rules and FIND MY LEVEL: every arcade game in the
 * app plays at a difficulty. × or the device's back closes it.
 */
export function HowToDialog({
  steps,
  rules,
  onClose,
}: {
  steps: readonly string[];
  rules: readonly string[];
  onClose: () => void;
}) {
  const t = useTranslations();

  return (
    <Modal transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <View style={styles.head}>
            <Text accessibilityRole="header" style={styles.title}>
              {t("title.howTo")}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("title.close")}
              onPress={onClose}
              style={styles.close}
            >
              <Text style={styles.closeMark}>×</Text>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.body}>
            {steps.map((step, i) => (
              <View key={step} style={styles.step}>
                <Text style={styles.n}>{i + 1}</Text>
                <Text style={styles.text}>{step}</Text>
              </View>
            ))}
            {rules.map((rule) => (
              <View key={rule} style={styles.rule}>
                <View style={styles.bullet} />
                <Text style={styles.text}>{rule}</Text>
              </View>
            ))}
            <FindMyLevel onOpen={onClose} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(42, 36, 64, 0.8)",
  },
  dialog: {
    maxHeight: "90%",
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(8, colors.accent),
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 16,
    borderBottomWidth: 3,
    borderColor: colors.track,
  },
  title: {
    fontFamily: fonts.pixelBold,
    fontSize: 20,
    letterSpacing: 3,
    color: colors.ink,
  },
  close: {
    alignItems: "center",
    justifyContent: "center",
    width: 48,
    height: 48,
  },
  closeMark: { fontFamily: fonts.pixelBold, fontSize: 28, color: colors.ink },
  body: { gap: 12, padding: 16 },
  step: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  n: {
    width: 28,
    height: 28,
    fontFamily: fonts.pixelBold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
    textAlign: "center",
    backgroundColor: colors.accent,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  rule: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  bullet: {
    width: 6,
    height: 6,
    marginTop: 9,
    backgroundColor: colors.softInk,
  },
  text: {
    flex: 1,
    fontFamily: fonts.words,
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
  },
});
