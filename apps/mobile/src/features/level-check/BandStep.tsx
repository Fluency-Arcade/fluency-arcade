import type { LevelCheckState } from "@fluency-arcade/core/features/level-check/levelCheck";
import { langText } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { PixelArt } from "@/components/ui/PixelArt";
import { PixelButton } from "@/components/ui/PixelButton";
import { usePlaySound } from "@/features/sound/usePlaySound";
import { colors, fonts, pixelShadow } from "@/theme/theme";

import { levelStyles } from "./levelStyles";

/** The tick on a tapped tile (board Lv59Kit), on a 6 × 5 pixel grid. */
const TICK = ["000001", "000010", "100100", "011000", "001000"] as const;

/**
 * A word band (board Lv59BPhone, second screen): 15 tiles of the band's tier
 * and made-up words in three columns, each a toggle tapped as known; the
 * count tapped beside NEXT.
 */
export function BandStep({
  pack,
  state,
  onToggle,
  onNext,
}: {
  pack: LanguagePack;
  state: Extract<LevelCheckState, { step: "band" }>;
  onToggle: (id: string) => void;
  onNext: () => void;
}) {
  const t = useTranslations();
  const playSound = usePlaySound();

  return (
    <View style={levelStyles.panel}>
      <Text accessibilityRole="header" style={levelStyles.heading}>
        {t("levelCheck.bandHeading")}
      </Text>
      <Text style={levelStyles.line}>{t("levelCheck.bandLine")}</Text>
      <View
        accessibilityLabel={t("levelCheck.bandWords", { n: state.band })}
        style={styles.grid}
      >
        {state.tiles.map((tile) => {
          const on = state.tapped.includes(tile.id);

          return (
            <Pressable
              key={tile.id}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => {
                playSound("toggle");
                onToggle(tile.id);
              }}
              style={[styles.tile, on && styles.tileOn]}
            >
              <LangText
                t={langText(pack.meta.target, tile.text)}
                numberOfLines={1}
                adjustsFontSizeToFit
                style={styles.word}
              />
              {on && <PixelArt rows={TICK} px={2} color={colors.ink} />}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.foot}>
        <Text style={styles.count}>
          {t("levelCheck.tapped", { n: state.tapped.length })}
        </Text>
        <PixelButton
          label={t("levelCheck.next")}
          onPress={onNext}
          style={levelStyles.go}
          labelStyle={levelStyles.goLabel}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tile: {
    // Three to a row: a third of the row, less the gaps.
    width: "31.5%",
    flexGrow: 1,
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 4,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.line,
  },
  tileOn: {
    backgroundColor: colors.player,
    borderColor: colors.ink,
    boxShadow: pixelShadow(3, colors.ink),
  },
  word: { flexShrink: 1, fontSize: 19, color: colors.ink },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  count: {
    fontFamily: fonts.pixel,
    fontSize: 14,
    letterSpacing: 2,
    color: colors.softInk,
  },
});
