import { Redirect, useLocalSearchParams } from "expo-router";
import { Suspense } from "react";

import { Screen } from "@/components/Screen";
import { useSettings } from "@/features/settings/SettingsProvider";
import { SceneScreen } from "@/features/story/SceneScreen";
import { useScenes } from "@/features/story/storyQueries";

/** A scene's page in the chosen language (#782). */
export default function ScenePage() {
  const { sceneId } = useLocalSearchParams();
  const { packId } = useSettings();

  if (packId == null) {
    return <Redirect href="/" />;
  }

  return (
    <Suspense fallback={<Screen>{null}</Screen>}>
      <Scene packId={packId} sceneId={sceneId} />
    </Suspense>
  );
}

/** The page, once the pack's scenes are read; a scene it doesn't have goes back to the list. */
function Scene({
  packId,
  sceneId,
}: {
  packId: string;
  sceneId: string | string[] | undefined;
}) {
  const scene = useScenes(packId).find((s) => s.id === sceneId);

  if (!scene) {
    return <Redirect href="/story" />;
  }

  return <SceneScreen packId={packId} scene={scene} />;
}
