import {
  lineOfPrompt,
  youLines,
} from "@fluency-arcade/core/features/story/scenes";
import type { LanguageInfo, Scene } from "@fluency-arcade/core/packs/types";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { colors, fonts } from "@/theme/theme";

import { LineBefore, SpeakerChip } from "./LineBefore";

/**
 * Over a story round's prompt: the line said before it (the other
 * speaker's), and YOU with the line's number among the YOU lines.
 */
export function StoryLineContext({
  scene,
  promptId,
  target,
}: {
  scene: Scene;
  promptId: string;
  target: LanguageInfo;
}) {
  const t = useTranslations();
  const at = lineOfPrompt(promptId);
  const line = scene.lines[at];
  const before = at > 0 ? scene.lines.at(at - 1) : null;
  const yours = youLines(scene);

  return (
    <View style={styles.context}>
      {before && <LineBefore line={before} target={target} />}
      <View style={styles.speakerRow}>
        <SpeakerChip speaker="you" />
        <Text style={styles.label}>
          {t("story.lineOf", {
            n: yours.indexOf(line) + 1,
            total: yours.length,
          })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  context: {
    gap: 8,
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  speakerRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  label: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    letterSpacing: 2,
    color: colors.muted,
  },
});
