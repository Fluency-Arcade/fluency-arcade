import type { DuelState } from "@fluency-arcade/core/game/duel";
import { feedbackBandContent } from "@fluency-arcade/core/game/feedbackBandContent";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/** The panel's colour: the band's for the outcome. */
const TONES = {
  right: colors.player,
  wrong: colors.rival,
  stage: colors.accent,
} as const;

/**
 * Listening's outcome, in place of REPLAY and the fuse: the band's label,
 * what was said written out, so the player links sound and spelling, with
 * its meaning; what the player typed stays struck through in the box below.
 * Long words, sentences and meanings step down to fit the panel.
 */
export function ListeningFeedback({
  state,
  short,
}: {
  state: DuelState;
  /** Little room above the box (the keyboard up on a small phone): smaller text. */
  short: boolean;
}) {
  const t = useTranslations();
  const band = feedbackBandContent(state, t);
  const { round } = state;
  // SENTENCES' rounds count under the gap kind, and are written smaller over more lines.
  const sentence = round.promptKind === "gap";

  if (!band) {
    return null;
  }

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.panel,
        short && styles.panelShort,
        { backgroundColor: TONES[band.tone] },
      ]}
    >
      <Text style={[styles.label, short && styles.labelShort]}>
        {band.label}
      </Text>
      <LangText
        t={round.prompt}
        numberOfLines={
          short ? 2 : sentence ? 4 : round.prompt.reading == null ? 2 : 3
        }
        adjustsFontSizeToFit
        minimumFontScale={0.5}
        style={[
          styles.written,
          sentence && styles.sentence,
          short && styles.writtenShort,
        ]}
      />
      {round.translation && (
        <LangText
          t={round.translation}
          numberOfLines={short ? 1 : 2}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
          style={[styles.meaning, short && styles.meaningShort]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(6, colors.ink),
  },
  label: {
    fontFamily: fonts.pixelBold,
    fontSize: 20,
    letterSpacing: 2,
    color: colors.ink,
  },
  written: {
    alignSelf: "stretch",
    fontSize: 40,
    lineHeight: 46,
    color: colors.ink,
    textAlign: "center",
  },
  sentence: { fontSize: 28, lineHeight: 34 },
  meaning: {
    alignSelf: "stretch",
    fontSize: 22,
    lineHeight: 28,
    color: colors.ink,
    textAlign: "center",
  },
  panelShort: { gap: 0, paddingVertical: 4 },
  labelShort: { fontSize: 14 },
  writtenShort: { fontSize: 22, lineHeight: 26 },
  meaningShort: { fontSize: 15, lineHeight: 19 },
});
