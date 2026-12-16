import {
  type BreakdownGrammar,
  breakdownParts,
} from "@fluency-arcade/core/features/story/scenes";
import { langText } from "@fluency-arcade/core/game/types";
import type { LanguageInfo, SceneLine } from "@fluency-arcade/core/packs/types";
import { StyleSheet, Text, View } from "react-native";

import { LangText } from "@/components/LangText";
import { colors, fonts } from "@/theme/theme";

/**
 * LISTEN's BREAKDOWN (#877, as the web's #783 at phone width): the line's
 * parts in order, each in the target language with its meaning beside it
 * and, under the meaning, the pack's grammar point (its target and English)
 * and the part's note. Keyed by the line, so its list is fixed while shown.
 */
export function LineBreakdown({
  line,
  grammar,
  target,
}: {
  line: SceneLine;
  grammar: readonly BreakdownGrammar[];
  target: LanguageInfo;
}) {
  return (
    <View>
      {breakdownParts(line, grammar).map(({ point, ...part }, i) => (
        <View key={i} style={styles.part}>
          <LangText t={langText(target, part.text)} style={styles.text} />
          <View style={styles.meaning}>
            <Text style={styles.base}>{part.base}</Text>
            {point && (
              <Text style={[styles.more, styles.grammar]}>
                <LangText t={langText(target, point.target)} />
                {` · ${point.base}`}
              </Text>
            )}
            {part.note != null && <Text style={styles.more}>{part.note}</Text>}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // A row per part: the part, then its meaning with its grammar point and note under it.
  part: {
    flexDirection: "row",
    gap: 16,
    paddingVertical: 2,
    borderBottomWidth: 2,
    borderColor: colors.track,
  },
  text: { width: "36%", fontSize: 18, lineHeight: 22, color: colors.ink },
  meaning: { flex: 1 },
  base: {
    fontFamily: fonts.words,
    fontSize: 15,
    lineHeight: 20,
    color: colors.softInk,
  },
  more: {
    fontFamily: fonts.words,
    fontSize: 14,
    lineHeight: 18,
    color: colors.softInk,
  },
  grammar: { color: colors.ink },
});
