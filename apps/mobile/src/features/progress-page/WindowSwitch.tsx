import {
  type ProgressWindow,
  WINDOWS,
} from "@fluency-arcade/core/features/progress-page/progressSeries";
import { useRouter } from "expo-router";
import { useTranslations } from "use-intl";

import { Tabs } from "./Tabs";

/**
 * The window switch (board Pg53D): 4 WEEKS, 3 MONTHS, ALL TIME, each
 * setting the screen's `window` route param, so the screen keeps it.
 */
export function WindowSwitch({ window }: { window: ProgressWindow }) {
  const t = useTranslations();
  const router = useRouter();

  return (
    <Tabs
      label={t("progressPage.windowLabel")}
      options={WINDOWS.map((w) => ({
        value: w,
        label: t(`progressPage.windows.${w}`),
      }))}
      selected={window}
      onSelect={(w) => router.setParams({ window: w })}
    />
  );
}
