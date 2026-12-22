import { askedScript } from "@fluency-arcade/core/features/level-check/levelCheck";
import { getPackShell } from "@fluency-arcade/core/packs/index";
import { Redirect, useRouter } from "expo-router";
import { Suspense } from "react";

import { Screen } from "@/components/Screen";
import { opensScriptLesson } from "@/features/script/lessonPacks";
import { ScriptLesson } from "@/features/script/ScriptLesson";
import { useSettings } from "@/features/settings/SettingsProvider";
import { goBack } from "@/lib/goBack";

/**
 * The script lesson (#1046), opened by NOT YET on the level check, on the
 * first screen (the hub is under it) or a retake (the ARCADE list is). BACK,
 * SKIP and PLAY go back there, as the swipe back does. A pack with no
 * lesson goes to the first screen.
 */
export default function ReadPage() {
  const router = useRouter();
  const { packId } = useSettings();
  const pack = packId == null ? null : getPackShell(packId);
  const script = pack && askedScript(pack);

  if (pack == null || script == null || !opensScriptLesson(pack.meta.id)) {
    return <Redirect href="/" />;
  }

  return (
    <Suspense fallback={<Screen>{null}</Screen>}>
      <ScriptLesson
        pack={pack}
        script={script}
        onLeave={() => goBack(router, "/")}
      />
    </Suspense>
  );
}
