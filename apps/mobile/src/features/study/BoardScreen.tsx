import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { AreaHeader } from "@/components/AreaHeader";
import { PixelArt } from "@/components/ui/PixelArt";
import { colors, fonts } from "@/theme/theme";

import { CHEVRON_ROWS } from "./boardArt";

/**
 * The board's screen: the top (BACK, WORDBOOK, sound, STUDY), the board
 * scrolling if it must, and YOUR SESSION under or beside it on a tablet
 * (`panel`) or START pinned to the bottom on a phone (`pinned`).
 */
export function BoardScreen({
  beside = false,
  panel = false,
  pinned = false,
  children,
}: {
  beside?: boolean;
  panel?: ReactNode;
  pinned?: ReactNode;
  children: ReactNode;
}) {
  const t = useTranslations();

  return (
    <>
      <AreaHeader
        title={t("study.title")}
        strip={colors.player}
        status={<WordbookLink />}
      />
      <ScrollView
        contentContainerStyle={[styles.body, beside && styles.beside]}
      >
        <View style={beside && styles.half}>{children}</View>
        {panel !== false && <View style={beside && styles.half}>{panel}</View>}
      </ScrollView>
      {pinned}
    </>
  );
}

/** WORDBOOK in the top bar, beside the sound button. */
function WordbookLink() {
  const t = useTranslations();
  const router = useRouter();

  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push("/wordbook")}
      style={({ pressed }) => [styles.wordbook, pressed && styles.pressed]}
    >
      <Text style={styles.wordbookText}>{t("study.wordbook")}</Text>
      <PixelArt rows={CHEVRON_ROWS} px={2} color={colors.board} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  body: { gap: 22, paddingTop: 20, paddingRight: 8, paddingBottom: 16 },
  beside: { flexDirection: "row", alignItems: "stretch" },
  half: { flex: 1 },
  wordbook: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 12,
    borderWidth: 3,
    borderColor: colors.line,
  },
  pressed: { backgroundColor: colors.tile },
  wordbookText: {
    fontFamily: fonts.pixel,
    fontSize: 13,
    letterSpacing: 2,
    color: colors.board,
  },
});
