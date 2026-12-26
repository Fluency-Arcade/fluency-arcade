import { WORDBOOK } from "@fluency-arcade/core/config/game";
import type { TroubleWord } from "@fluency-arcade/core/features/wordbook/troubleWords";
import { langText, mainMeaning } from "@fluency-arcade/core/game/types";
import { findItem } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { colors, fonts } from "@/theme/theme";

import { boardStyles } from "./boardStyles";
import { focusStyles } from "./focusStyles";

/** The most the device's font size grows a row's text: as much as the five fixed-height rows hold. */
const ROW_TEXT_MAX_SCALE = 1.2;

/**
 * TROUBLE WORDS, as the web's: the items the account keeps missing, all
 * time, each with its target word, main meaning and how many it got right.
 * Rows are not pressable. None yet: one line.
 */
export function TroubleWords({
  pack,
  trouble,
}: {
  pack: LanguagePack;
  trouble: TroubleWord[];
}) {
  const t = useTranslations();

  return (
    <View style={focusStyles.part}>
      <Text accessibilityRole="header" style={boardStyles.caption}>
        {t("wordbook.focus.troubleTitle")}
      </Text>
      <View
        role={trouble.length === 0 ? undefined : "list"}
        style={[focusStyles.troubleBox, trouble.length === 0 && styles.empty]}
      >
        {trouble.length === 0 ? (
          <Text style={styles.none}>{t("wordbook.focus.noTrouble")}</Text>
        ) : (
          trouble.map((word, i) => (
            <TroubleRow
              key={word.itemId}
              pack={pack}
              word={word}
              last={i === WORDBOOK.troubleWords - 1}
            />
          ))
        )}
      </View>
    </View>
  );
}

/** One trouble word: its target word over its main meaning, and its right answers. */
function TroubleRow({
  pack,
  word: { itemId, right, total, missedLast },
  last,
}: {
  pack: LanguagePack;
  word: TroubleWord;
  /** The fifth row, on the box's own border. */
  last: boolean;
}) {
  const t = useTranslations();
  const item = findItem(pack, itemId);

  if (!item) {
    return null;
  }

  const { target, base } = pack.meta;

  return (
    <View
      role="listitem"
      style={[focusStyles.troubleRow, last && focusStyles.lastRow]}
    >
      <View style={focusStyles.troubleWord}>
        <LangText
          t={langText(target, item.target)}
          numberOfLines={1}
          maxFontSizeMultiplier={ROW_TEXT_MAX_SCALE}
          style={styles.target}
        />
        <LangText
          t={langText(base, mainMeaning(item))}
          numberOfLines={1}
          maxFontSizeMultiplier={ROW_TEXT_MAX_SCALE}
          style={styles.meaning}
        />
      </View>
      <View style={styles.stat}>
        <Text maxFontSizeMultiplier={ROW_TEXT_MAX_SCALE} style={styles.right}>
          {t("wordbook.focus.troubleRight", { right, total })}
        </Text>
        {missedLast >= WORDBOOK.troubleMissedLast && (
          <Text
            maxFontSizeMultiplier={ROW_TEXT_MAX_SCALE}
            style={styles.missed}
          >
            {t("wordbook.focus.troubleMissed", { n: missedLast })}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { justifyContent: "center" },
  none: {
    paddingHorizontal: 18,
    fontFamily: fonts.words,
    fontSize: 15,
    lineHeight: 21,
    color: colors.softInk,
    textAlign: "center",
  },
  target: { fontSize: 18, lineHeight: 22, color: colors.ink },
  meaning: { fontSize: 14, lineHeight: 17, color: colors.muted },
  // Leaves the word its room: a long "missed" line takes a second line (Polish on a 320dp phone).
  stat: { alignItems: "flex-end", gap: 2, maxWidth: "64%" },
  right: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    letterSpacing: 1,
    color: colors.ink,
    textAlign: "right",
  },
  missed: {
    fontFamily: fonts.pixel,
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0.5,
    color: colors.muted,
    textAlign: "right",
  },
});
