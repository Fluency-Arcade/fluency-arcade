import type { DueNow } from "@fluency-arcade/core/features/wordbook/dueToday";
import type { FocusToday } from "@fluency-arcade/core/features/wordbook/wordbook";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { colors, pixelShadow } from "@/theme/theme";

import { boardStyles } from "./boardStyles";
import { DuePractice } from "./DuePractice";
import { TroubleWords } from "./TroubleWords";

/**
 * FOCUS TODAY (round 56, option F, board Wb56FPhone), as the web's: one
 * wide PRACTISE N DUE over the DUE items, then the trouble words. A new
 * account, with nothing answered: a line and PLAY.
 */
export function FocusBoard({
  pack,
  today,
  due,
}: {
  pack: LanguagePack;
  /** Null for a new account. */
  today: FocusToday | null;
  /** The DUE items the search and filters match; null for a new account. */
  due: DueNow | null;
}) {
  const t = useTranslations();
  const router = useRouter();

  return (
    <View style={boardStyles.board}>
      <View style={boardStyles.head}>
        <Text accessibilityRole="header" style={boardStyles.title}>
          {t("wordbook.focus.title")}
        </Text>
      </View>
      {today && due ? (
        <>
          <DuePractice pack={pack} due={due} answerMs={today.answerMs} />
          <TroubleWords pack={pack} trouble={today.trouble} />
        </>
      ) : (
        <>
          <Text style={boardStyles.text}>{t("wordbook.focus.nothing")}</Text>
          <PixelButton
            label={t("wordbook.play")}
            onPress={() => router.push("/arcade")}
            style={styles.action}
            labelStyle={styles.actionLabel}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // The board's smaller gold action: 44 high, ink shadow.
  action: {
    alignSelf: "flex-start",
    height: 44,
    paddingHorizontal: 22,
    paddingVertical: 0,
    boxShadow: pixelShadow(4, colors.ink),
  },
  actionLabel: { fontSize: 16 },
});
