import type { ShownBreakdown } from "@fluency-arcade/core/features/progress-page/breakdown";
import { focusKindName } from "@fluency-arcade/core/features/wordbook/focusKindName";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { PixelDialog } from "@/components/ui/PixelDialog";
import { colors, fonts } from "@/theme/theme";

/**
 * The ? button and the dialog it opens (round 73, option B; the web's
 * `HelpButton`): one line on what each figure, the coverage and the chosen
 * breakdown mean, the only place the page explains itself. CLOSE, × and
 * the device's back close it.
 */
export function HelpButton({
  by,
  pack,
}: {
  by: ShownBreakdown;
  pack: PackShell;
}) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const typingRace = t("modes.typing-race");
  const close = () => {
    setOpen(false);
  };
  const lines = [
    { term: t("progressPage.names.solid"), text: t("progressPage.help.solid") },
    {
      term: t("progressPage.names.right"),
      text: t("progressPage.help.right", { typingRace }),
    },
    { term: t("progressPage.speed.name"), text: t("progressPage.help.speed") },
    {
      term: t("progressPage.names.tooSlow"),
      text: t("progressPage.help.tooSlow"),
    },
    {
      term: t("progressPage.names.coverage"),
      text: t("progressPage.help.coverage"),
    },
    {
      term: t("progressPage.breakdown.name"),
      text: t(`progressPage.breakdown.foot.${by}`, {
        listening: focusKindName("toTarget", pack, t),
        danceOff: t("modes.listening"),
        sentenceBuilding: t("modes.sentence-building"),
        nounsRow: t("progressPage.breakdown.skills.noun").toUpperCase(),
        listeningRow: t(
          "progressPage.breakdown.skills.listening",
        ).toUpperCase(),
        sentenceOrderRow: t(
          "progressPage.breakdown.skills.sentence-order",
        ).toUpperCase(),
        typingRace,
      }),
    },
  ];

  return (
    <>
      <PixelButton
        variant="quiet"
        label="?"
        accessibilityLabel={t("progressPage.help.open")}
        onPress={() => {
          setOpen(true);
        }}
        style={styles.help}
        labelStyle={styles.helpLabel}
      />
      {open && (
        <PixelDialog title={t("progressPage.help.title")} onClose={close}>
          <ScrollView contentContainerStyle={styles.body}>
            {lines.map(({ term, text }) => (
              <View key={term} style={styles.line}>
                <Text style={styles.term}>{term}</Text>
                <Text style={styles.text}>{text}</Text>
              </View>
            ))}
            <PixelButton
              variant="quiet"
              label={t("progressPage.help.close")}
              onPress={close}
              style={styles.close}
              labelStyle={styles.closeLabel}
            />
          </ScrollView>
        </PixelDialog>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  help: { width: 44, height: 44, paddingHorizontal: 0 },
  helpLabel: { fontSize: 18 },
  body: { gap: 12, padding: 16 },
  line: { gap: 2 },
  term: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    letterSpacing: 2,
    color: colors.ink,
  },
  text: {
    fontFamily: fonts.words,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
  // Outlined in ink on the board, at the dialog's end.
  close: { alignSelf: "flex-end", borderColor: colors.ink },
  closeLabel: {
    fontFamily: fonts.pixelBold,
    letterSpacing: 2,
    color: colors.ink,
  },
});
