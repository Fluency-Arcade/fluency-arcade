import {
  points,
  seconds,
} from "@fluency-arcade/core/features/progress-page/chartPlots";

import type { Translator } from "@/i18n/translator";

/** A share 0 to 1 as the page reads it ("81%"), the dash with no answers. */
export const percentText = (t: Translator, share: number | null) => {
  const n = points(share);

  return n === null ? t("progressPage.none") : t("progressPage.percent", { n });
};

/** An average time in ms as the page reads it ("2.3s"), the dash with no right answers. */
export const secondsText = (t: Translator, ms: number | null) => {
  const n = seconds(ms);

  return n === null ? t("progressPage.none") : t("progressPage.seconds", { n });
};

/** A point's figures as its lane and its newest bar read them. */
export const pointText = (
  t: Translator,
  pt: {
    solid: number;
    right: number | null;
    speedMs: number | null;
    tooSlow: number | null;
  },
) => ({
  solid: t("progressPage.count", { n: pt.solid }),
  right: percentText(t, pt.right),
  speed: secondsText(t, pt.speedMs),
  slow: percentText(t, pt.tooSlow),
});
