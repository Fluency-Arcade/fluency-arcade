import { readWindow } from "@fluency-arcade/core/features/progress-page/progressParams";
import { Redirect, useLocalSearchParams } from "expo-router";

import { ProgressPage } from "@/features/progress-page/ProgressPage";
import { useSettings } from "@/features/settings/SettingsProvider";

/** The window switch's route param, 4 WEEKS when missing. */
type Params = Partial<Record<"window", string | string[]>>;

/**
 * The Progress page (#606) for the chosen language, opened from the
 * Wordbook's ALL PROGRESS; the window is the route's `window` param.
 */
export default function ProgressRoute() {
  const params = useLocalSearchParams<Params>();
  const { packId } = useSettings();

  // No language chosen yet: back to the first screen, which asks for one.
  if (packId == null) {
    return <Redirect href="/" />;
  }

  return <ProgressPage packId={packId} window={readWindow(params)} />;
}
