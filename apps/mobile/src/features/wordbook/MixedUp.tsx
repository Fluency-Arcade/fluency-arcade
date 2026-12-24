import type { MixedPair } from "@fluency-arcade/core/features/wordbook/mixedUp";
import {
  type LangText as LangTextValue,
  langText,
  mainMeaning,
} from "@fluency-arcade/core/game/types";
import { findItem } from "@fluency-arcade/core/packs/index";
import type { Item, LanguagePack } from "@fluency-arcade/core/packs/types";
import { useFocusEffect, useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { PixelButton } from "@/components/ui/PixelButton";
import { useInFlight } from "@/lib/useInFlight";
import { colors, fonts } from "@/theme/theme";

import { boardStyles } from "./boardStyles";
import { focusStyles } from "./focusStyles";

/** A word's text in a line of others: its reading, which `LangText` puts on a line of its own, is left out. */
export const inLine = ({ text, lang, dir }: LangTextValue) => ({
  text,
  lang,
  dir,
});

/** MIXED UP, as the web's (#1212, #1213): the pair mixed up most, each its target word and main meaning, over how many times, and STUDY, which opens study mode on every mixed-up word. */
export function MixedUp({
  pack,
  pair: { itemIds, times },
}: {
  pack: LanguagePack;
  pair: MixedPair;
}) {
  const t = useTranslations();
  const router = useRouter();
  // One push a press: a double tap would open study mode twice.
  const opening = useInFlight<true>();

  // Back on the Wordbook, STUDY opens study mode again.
  useFocusEffect(opening.stop);

  const [a, b] = itemIds.map((itemId) => findItem(pack, itemId));

  if (!a || !b) {
    return null;
  }

  const { target, base } = pack.meta;
  const word = (item: Item) => (
    <>
      <LangText t={inLine(langText(target, item.target))} />{" "}
      <LangText
        t={inLine(langText(base, mainMeaning(item)))}
        style={styles.meaning}
      />
    </>
  );

  return (
    <View style={focusStyles.part}>
      <Text accessibilityRole="header" style={boardStyles.caption}>
        {t("wordbook.focus.mixedTitle")}
      </Text>
      <View style={[focusStyles.weakRow, focusStyles.pairRow]}>
        <View style={focusStyles.weakTopic}>
          <Text numberOfLines={3} style={[focusStyles.weakName, styles.pair]}>
            {t.rich("wordbook.focus.mixedPair", {
              a: () => word(a),
              b: () => word(b),
            })}
          </Text>
          <Text style={focusStyles.weakSolid}>
            {t("wordbook.focus.mixedTimes", { n: times })}
          </Text>
        </View>
        <PixelButton
          label={t("study.study")}
          accessibilityLabel={t("wordbook.focus.mixedStudyAria", {
            a: a.target,
            b: b.target,
          })}
          onPress={() => {
            if (opening.start(true)) {
              router.push({
                pathname: "/study/session",
                params: { deck: "mixed" },
              });
            }
          }}
          style={[focusStyles.action, styles.study]}
          labelStyle={focusStyles.actionLabel}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pair: { fontFamily: fonts.words, letterSpacing: 0 },
  meaning: { fontSize: 13, color: colors.muted },
  study: { flexShrink: 0, alignSelf: "center" },
});
