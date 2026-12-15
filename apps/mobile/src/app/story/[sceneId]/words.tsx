import { loadPack } from "@fluency-arcade/core/packs/index";
import { Redirect, useLocalSearchParams } from "expo-router";
import { Suspense, use } from "react";

import { Screen } from "@/components/Screen";
import { useSettings } from "@/features/settings/SettingsProvider";
import { useScenes } from "@/features/story/storyQueries";
import { WordsScreen } from "@/features/story/WordsScreen";

/** A scene's WORDS step (#782). */
export default function WordsPage() {
  const { sceneId } = useLocalSearchParams();
  const { packId } = useSettings();

  if (packId == null) {
    return <Redirect href="/" />;
  }

  return (
    <Suspense fallback={<Screen>{null}</Screen>}>
      <Words packId={packId} sceneId={sceneId} />
    </Suspense>
  );
}

/** WORDS, once the pack's words and scenes are read; a scene it doesn't have goes back to the list. */
function Words({
  packId,
  sceneId,
}: {
  packId: string;
  sceneId: string | string[] | undefined;
}) {
  const pack = use(loadPack(packId));
  const scene = useScenes(packId).find((s) => s.id === sceneId);

  if (!scene) {
    return <Redirect href="/story" />;
  }

  return <WordsScreen pack={pack} scene={scene} />;
}
