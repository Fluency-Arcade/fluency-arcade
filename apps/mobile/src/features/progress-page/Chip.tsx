import { changeChip } from "@fluency-arcade/core/features/progress-page/changeChip";
import { Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { progressStyles as p } from "./progressStyles";

const TONE = {
  good: [p.good, p.goodText],
  bad: [p.bad, p.badText],
  flat: [p.flat, p.flatText],
} as const;

/**
 * A change chip (round 73, option B; the web's `Chip`): ▲ or ▼ and the
 * size of the change, green when it is good and red when it is bad; the
 * dash when there is no change to show. `aria` reads the change out in
 * words.
 */
export function Chip({
  n,
  lowerIsBetter = false,
  unit,
  aria,
}: {
  /** The change; null for none to show. */
  n: number | null;
  /** SPEED and TOO SLOW, where going down is good. */
  lowerIsBetter?: boolean;
  /** The change's size with its unit ("27", "6%", "0.3s"). */
  unit: (n: number) => string;
  aria: string | null;
}) {
  const t = useTranslations();
  const chip = n === null ? null : changeChip(n, lowerIsBetter);
  const [box, ink] = TONE[chip?.tone ?? "flat"];

  return (
    <View
      accessible={aria !== null}
      accessibilityLabel={aria ?? undefined}
      style={[p.chip, box]}
    >
      <Text numberOfLines={1} style={[p.chipText, ink]}>
        {chip === null
          ? t("progressPage.noChange")
          : t("progressPage.chip", { dir: chip.dir, n: unit(chip.n) })}
      </Text>
    </View>
  );
}

/** FIRST WEEK, in a chip's place. */
export function FirstWeekTag() {
  const t = useTranslations();

  return (
    <View style={[p.chip, p.tag]}>
      <Text numberOfLines={1} style={[p.chipText, p.tagText]}>
        {t("progressPage.firstWeek")}
      </Text>
    </View>
  );
}
