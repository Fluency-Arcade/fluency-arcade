import { sceneWordIds } from "@fluency-arcade/core/features/story/scenes";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { Redirect, useLocalSearchParams } from "expo-router";
import { Suspense, use } from "react";

import { Screen } from "@/components/Screen";
import { useSettings } from "@/features/settings/SettingsProvider";
import { useScenes } from "@/features/story/storyQueries";
import { Study } from "@/features/study/Study";

/** Study mode (#780), with a story mode scene's deck when a scene opened it (`?scene=`). */
export default function StudyPage() {
  const { scene } = useLocalSearchParams();
  const { packId } = useSettings();

  // No language chosen yet: back to the first screen, which asks for one.
  if (packId == null) {
    return <Redirect href="/" />;
  }

  return (
    <Suspense fallback={<Screen>{null}</Screen>}>
      <StudyFor packId={packId} sceneId={scene} />
    </Suspense>
  );
}

/** Study mode once the pack's words and scenes are read; a scene the pack doesn't have shows no scene deck. */
function StudyFor({
  packId,
  sceneId,
}: {
  packId: string;
  sceneId: string | string[] | undefined;
}) {
  const pack = use(loadPack(packId));
  const scene = useScenes(packId).find((s) => s.id === sceneId);

  return (
    <Study
      pack={pack}
      scene={
        scene
          ? {
              id: scene.id,
              name: scene.name,
              words: sceneWordIds(scene).length,
            }
          : null
      }
    />
  );
}
