import { STORY_DIFFICULTIES } from "@fluency-arcade/core/config/game";
import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { ToggleRow } from "@/components/ui/ToggleRow";
import { useSettings } from "@/features/settings/SettingsProvider";
import { colors, fonts } from "@/theme/theme";

/**
 * The last step, PLAY THE SCENE (board St57BStart): the difficulty, the
 * last one picked on this device (else EASY), a line on what it asks, and
 * START. It is step 3: the app has no STUDY step.
 */
export function PlayPanel({
  sceneId,
  language,
}: {
  sceneId: string;
  /** The pack's target language's name, for Hard's line. */
  language: string;
}) {
  const t = useTranslations();
  const router = useRouter();
  const { storyDifficulty, setStoryDifficulty } = useSettings();

  return (
    <View style={styles.play}>
      <View style={styles.title}>
        <Text style={styles.number}>3</Text>
        <Text accessibilityRole="header" style={styles.titleText}>
          {t("story.steps.play")}
        </Text>
      </View>
      <ToggleRow
        label={t("story.difficultyLabel")}
        options={STORY_DIFFICULTIES.map((d) => ({
          value: d,
          label: t(`story.difficulties.${d}`),
        }))}
        value={storyDifficulty}
        onChange={setStoryDifficulty}
      />
      <Text style={styles.hint}>
        {t(`story.hints.${storyDifficulty}`, { language })}
      </Text>
      <PixelButton
        label={t("story.start")}
        onPress={() => router.push(`/story/${sceneId}/play/${storyDifficulty}`)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  play: {
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: colors.ink,
  },
  title: { flexDirection: "row", alignItems: "center", gap: 10 },
  number: {
    width: 30,
    height: 30,
    fontFamily: fonts.pixelBold,
    fontSize: 16,
    lineHeight: 30,
    color: colors.ink,
    textAlign: "center",
    backgroundColor: colors.accent,
  },
  titleText: {
    fontFamily: fonts.pixelBold,
    fontSize: 16,
    letterSpacing: 2,
    color: colors.board,
  },
  hint: { fontFamily: fonts.words, fontSize: 16, color: colors.line },
});
