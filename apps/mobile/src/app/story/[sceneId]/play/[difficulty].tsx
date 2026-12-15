import { STORY_DIFFICULTIES } from "@fluency-arcade/core/config/game";
import { nextScene } from "@fluency-arcade/core/features/story/sceneList";
import type { StoryDifficulty } from "@fluency-arcade/core/features/story/storyRounds";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { useQuery } from "@tanstack/react-query";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { Suspense, use } from "react";

import { Screen } from "@/components/Screen";
import { useSettings } from "@/features/settings/SettingsProvider";
import { StoryGame } from "@/features/story/StoryGame";
import { storyQuery, useScenes } from "@/features/story/storyQueries";
import { goBack } from "@/lib/goBack";

/** A scene's game at the difficulty in the route (#782). */
export default function StoryPlayPage() {
  const { sceneId, difficulty } = useLocalSearchParams();
  const { packId } = useSettings();
  const level = STORY_DIFFICULTIES.find((d) => d === difficulty);

  if (packId == null) {
    return <Redirect href="/" />;
  }

  if (!level) {
    return <Redirect href="/story" />;
  }

  return (
    <Suspense fallback={<Screen>{null}</Screen>}>
      <Game packId={packId} sceneId={sceneId} difficulty={level} />
    </Suspense>
  );
}

/**
 * The game, once the pack's words and scenes are read; a scene it doesn't
 * have goes back to the list. NEXT SCENE is the one after it not yet
 * cleared, counting this one cleared.
 */
function Game({
  packId,
  sceneId,
  difficulty,
}: {
  packId: string;
  sceneId: string | string[] | undefined;
  difficulty: StoryDifficulty;
}) {
  const router = useRouter();
  const pack = use(loadPack(packId));
  const scenes = useScenes(packId);
  const { data } = useQuery(storyQuery(packId));
  const scene = scenes.find((s) => s.id === sceneId);

  if (!scene) {
    return <Redirect href="/story" />;
  }

  const next = nextScene(
    scenes,
    { ...data?.cleared, [scene.id]: difficulty },
    scene.id,
  );

  return (
    <StoryGame
      key={`${scene.id}-${difficulty}`}
      pack={pack}
      scene={scene}
      difficulty={difficulty}
      nextSceneId={next ? next.id : null}
      onBack={() => goBack(router, `/story/${scene.id}`)}
      onScene={(id) =>
        id === scene.id
          ? router.dismissTo(`/story/${id}`)
          : router.replace(`/story/${id}`)
      }
    />
  );
}
