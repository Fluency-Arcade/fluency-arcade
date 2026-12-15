import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { BORDER, colors, fonts } from "@/theme/theme";

import { CheckIcon } from "./StoryGlyphs";
import { useStorySteps } from "./StoryStepsProvider";

/** One step's button: its number and name, and a tick once opened. */
function Step({
  n,
  name,
  done,
  onPress,
}: {
  n: number;
  name: string;
  done: boolean;
  onPress: () => void;
}) {
  const t = useTranslations();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={done ? `${name}. ${t("story.done")}` : name}
      onPress={onPress}
      style={({ pressed }) => [styles.step, pressed && styles.pressed]}
    >
      <Text style={styles.number}>{n}</Text>
      <Text style={styles.name}>{name}</Text>
      {done && <CheckIcon color={colors.playerInk} />}
    </Pressable>
  );
}

/**
 * The scene's steps before playing it (board St57BStart, at App · 390):
 * LISTEN and WORDS, each with a tick once opened while the app runs. The
 * web's STUDY step is left out: the app has no study mode yet.
 */
export function SceneSteps({ sceneId }: { sceneId: string }) {
  const t = useTranslations();
  const router = useRouter();
  const { seen } = useStorySteps();

  return (
    <View accessibilityLabel={t("story.stepsLabel")} style={styles.steps}>
      <Step
        n={1}
        name={t("story.steps.listen")}
        done={seen(sceneId, "listen")}
        onPress={() => router.push(`/story/${sceneId}/listen`)}
      />
      <Step
        n={2}
        name={t("story.steps.words")}
        done={seen(sceneId, "words")}
        onPress={() => router.push(`/story/${sceneId}/words`)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  steps: { gap: 12 },
  step: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 54,
    paddingHorizontal: 12,
    backgroundColor: colors.white,
    borderWidth: BORDER,
    borderColor: colors.ink,
  },
  pressed: { backgroundColor: colors.track },
  number: {
    width: 30,
    height: 30,
    fontFamily: fonts.pixelBold,
    fontSize: 16,
    lineHeight: 30,
    color: colors.board,
    textAlign: "center",
    backgroundColor: colors.ink,
  },
  name: {
    flex: 1,
    fontFamily: fonts.pixelBold,
    fontSize: 16,
    letterSpacing: 2,
    color: colors.ink,
  },
});
