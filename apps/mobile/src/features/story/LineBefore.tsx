import { langText } from "@fluency-arcade/core/game/types";
import type { LanguageInfo, SceneLine } from "@fluency-arcade/core/packs/types";
import { StyleSheet, Text } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { colors, fonts } from "@/theme/theme";

/** The line said before the one shown, small: its speaker, its words and their English. */
export function LineBefore({
  line,
  target,
}: {
  line: SceneLine;
  target: LanguageInfo;
}) {
  const t = useTranslations();

  return (
    <Text style={styles.before}>
      <Text
        style={styles.label}
      >{`${t(`story.speakers.${line.speaker}`)} · `}</Text>
      <LangText t={langText(target, line.target)} />
      {` · ${line.base}`}
    </Text>
  );
}

/** A speaker's chip: STAFF in ink, YOU in teal. */
export function SpeakerChip({ speaker }: { speaker: SceneLine["speaker"] }) {
  const t = useTranslations();

  return (
    <Text style={[styles.chip, speaker === "you" ? styles.you : styles.staff]}>
      {t(`story.speakers.${speaker}`)}
    </Text>
  );
}

const styles = StyleSheet.create({
  before: {
    fontFamily: fonts.words,
    fontSize: 15,
    color: colors.muted,
    textAlign: "center",
  },
  label: { fontFamily: fonts.pixelBold, fontSize: 13, letterSpacing: 2 },
  chip: {
    alignSelf: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    letterSpacing: 2,
  },
  staff: { color: colors.board, backgroundColor: colors.ink },
  you: { color: colors.ink, backgroundColor: colors.player },
});
