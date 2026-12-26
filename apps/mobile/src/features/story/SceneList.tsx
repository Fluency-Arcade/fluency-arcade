import { sceneStates } from "@fluency-arcade/core/features/story/sceneList";
import { sceneWordIds } from "@fluency-arcade/core/features/story/scenes";
import { langText } from "@fluency-arcade/core/game/types";
import { getPackShell } from "@fluency-arcade/core/packs/index";
import type { Scene } from "@fluency-arcade/core/packs/types";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { AreaHeader } from "@/components/AreaHeader";
import { LangText } from "@/components/LangText";
import { Screen } from "@/components/Screen";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { SceneChip } from "./SceneChip";
import { SceneIcon } from "./StoryGlyphs";
import { storyQuery } from "./storyQueries";

/**
 * The scene list (board St57BScenes, at App · 390): the pack's scenes in
 * order, each with its chip. Every scene is open to the account, in any
 * order. Until the account's cleared scenes are read (or offline) each
 * shows PLAY, the first lit.
 */
export function SceneList({
  packId,
  scenes,
}: {
  packId: string;
  scenes: readonly Scene[];
}) {
  const t = useTranslations();
  const router = useRouter();
  const { data } = useQuery(storyQuery(packId));
  const states = sceneStates(scenes, data?.cleared ?? {});
  const { target } = getPackShell(packId).meta;

  return (
    <Screen>
      <AreaHeader title={t("story.title")} strip={colors.rival} inBar />
      <ScrollView
        accessibilityLabel={t("story.scenesLabel")}
        contentContainerStyle={styles.list}
      >
        {scenes.map((scene, i) => {
          const state = states[i];
          const counts = t("story.counts", {
            lines: scene.lines.length,
            words: sceneWordIds(scene).length,
          });

          return (
            <Pressable
              key={scene.id}
              accessibilityRole="button"
              accessibilityLabel={`${t("story.sceneNumber", { n: i + 1 })}. ${scene.name}. ${counts}`}
              onPress={() => router.push(`/story/${scene.id}`)}
              style={({ pressed }) => [
                styles.card,
                state === "next" && styles.next,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.art}>
                <SceneIcon
                  icon={scene.icon}
                  px={5}
                  color={colors.rival}
                  detail={colors.night}
                />
              </View>
              <View style={styles.text}>
                <Text numberOfLines={1} style={styles.name}>
                  {scene.name.toUpperCase()}
                </Text>
                <Text numberOfLines={2} style={styles.meta}>
                  <LangText t={langText(target, scene.target)} />
                  {` · ${counts}`}
                </Text>
              </View>
              {state !== "locked" && <SceneChip state={state} />}
            </Pressable>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12, paddingTop: 22, paddingRight: 8, paddingBottom: 16 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 84,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(8),
  },
  // The first scene not cleared yet.
  next: {
    borderColor: colors.accent,
    boxShadow: pixelShadow(8, colors.accent),
  },
  // Pressed in: the card moves onto its shadow.
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
  art: {
    alignItems: "center",
    justifyContent: "center",
    width: 56,
    height: 56,
    backgroundColor: colors.night,
  },
  text: { flex: 1, gap: 4 },
  name: {
    fontFamily: fonts.pixelBold,
    fontSize: 14,
    letterSpacing: 1,
    color: colors.ink,
  },
  meta: { fontFamily: fonts.words, fontSize: 15, color: colors.softInk },
});
