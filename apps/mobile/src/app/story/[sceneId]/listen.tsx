import { getPackShell } from "@fluency-arcade/core/packs/index";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { Suspense } from "react";

import { Screen } from "@/components/Screen";
import { useSettings } from "@/features/settings/SettingsProvider";
import { ListenScreen } from "@/features/story/ListenScreen";
import { useScenes } from "@/features/story/storyQueries";
import { goBack } from "@/lib/goBack";

/** A scene's LISTEN step (#782). */
export default function ListenPage() {
  const { sceneId } = useLocalSearchParams();
  const { packId } = useSettings();

  if (packId == null) {
    return <Redirect href="/" />;
  }

  return (
    <Suspense fallback={<Screen>{null}</Screen>}>
      <Listen packId={packId} sceneId={sceneId} />
    </Suspense>
  );
}

/** LISTEN, once the pack's scenes and the device's voices are read; a scene it doesn't have goes back to the list. */
function Listen({
  packId,
  sceneId,
}: {
  packId: string;
  sceneId: string | string[] | undefined;
}) {
  const router = useRouter();
  const scene = useScenes(packId).find((s) => s.id === sceneId);

  if (!scene) {
    return <Redirect href="/story" />;
  }

  return (
    <ListenScreen
      scene={scene}
      target={getPackShell(packId).meta.target}
      onBack={() => goBack(router, `/story/${scene.id}`)}
    />
  );
}
