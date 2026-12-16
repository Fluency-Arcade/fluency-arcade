import type { DailyItem } from "@fluency-arcade/core/features/daily/dailySet";
import {
  langText,
  mainMeaning,
  targetText,
} from "@fluency-arcade/core/game/types";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { Pressable, StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { Speaker } from "@/features/sound/Speaker";
import { BORDER, colors } from "@/theme/theme";

/**
 * One of today's items on the learn screen (board Dl60APhone): its speaker
 * (only where a voice can say it), then the target with its main meaning
 * under it. No PHRASE or WORD tag on a phone. The row being said is lit
 * (HEARING ONE).
 */
export function DailyItemRow({
  item,
  pack,
  saying,
  onSay,
  last,
}: {
  item: DailyItem;
  pack: PackShell;
  saying: boolean;
  /** Says the item; absent when no voice on the device speaks the language. */
  onSay?: () => void;
  /** The panel's last row: no rule under it. */
  last: boolean;
}) {
  const t = useTranslations();
  const { target, base } = pack.meta;

  return (
    <View style={[styles.row, saying && styles.rowSaying, last && styles.last]}>
      {onSay && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("daily.learn.sayAria", { text: item.target })}
          accessibilityState={{ selected: saying }}
          onPress={onSay}
          style={({ pressed }) => [
            styles.speaker,
            (saying || pressed) && styles.speakerLit,
          ]}
        >
          <Speaker
            on
            color={colors.ink}
            waveColor={saying ? colors.ink : colors.accent}
          />
        </Pressable>
      )}
      <View style={styles.words}>
        <LangText t={targetText(target, item)} style={styles.target} />
        <LangText
          t={langText(base, mainMeaning(item))}
          style={styles.meaning}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 88,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 3,
    borderColor: colors.track,
  },
  last: { borderBottomWidth: 0 },
  // HEARING ONE: the row being said, its speaker lit.
  rowSaying: { backgroundColor: colors.accentPale },
  speaker: {
    alignItems: "center",
    justifyContent: "center",
    width: 44,
    height: 44,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
  },
  speakerLit: { backgroundColor: colors.accent },
  words: { flex: 1, gap: 2, minWidth: 0 },
  target: { fontSize: 21, lineHeight: 26, color: colors.ink },
  meaning: { fontSize: 15, lineHeight: 19, color: colors.muted },
});
