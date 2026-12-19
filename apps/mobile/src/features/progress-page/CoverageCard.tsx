import { DIFFICULTIES, MAX_TIER } from "@fluency-arcade/core/config/game";
import type { TierCoverage } from "@fluency-arcade/core/features/progress-page/packCoverage";
import { tierName } from "@fluency-arcade/core/features/wordbook/filterNames";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { colors, fonts } from "@/theme/theme";

import { progressStyles as p } from "./progressStyles";
import { Caption } from "./TrendCard";

const share = (n: number, size: number) =>
  size > 0 ? Math.round((100 * n) / size) : 0;

type Row = TierCoverage & { name: string };

/** One difficulty: its name and figures over its bar, SOLID then seen. */
function TierRow({ row: r, loading }: { row: Row; loading: boolean }) {
  const t = useTranslations();
  const solid = share(r.solid, r.size);
  const seen = share(r.seen, r.size);

  return (
    <View style={styles.tier}>
      <View style={styles.tierHead}>
        <Text style={styles.tierName}>{r.name}</Text>
        {loading ? (
          <View style={[p.block, styles.statBlock]} />
        ) : (
          <Text style={styles.stat}>
            {t("progressPage.coverage.stat", { seen, solid, size: r.size })}
          </Text>
        )}
      </View>
      {loading ? (
        <View style={[p.block, styles.barBlock]} />
      ) : (
        <View
          accessible
          accessibilityLabel={t("progressPage.coverage.aria", {
            tier: r.name,
            seen: r.seen,
            size: r.size,
            solid: r.solid,
          })}
          style={styles.bar}
        >
          <View style={[styles.solid, { width: `${String(solid)}%` }]} />
          <View style={[styles.seen, { width: `${String(seen - solid)}%` }]} />
        </View>
      )}
    </View>
  );
}

/** PACK COVERAGE's key: SOLID, seen and not seen yet, as the bars colour them. */
function CoverageKey() {
  const t = useTranslations();
  const keys = [
    [styles.swatchSolid, t("progressPage.coverage.solidKey")],
    [styles.swatchSeen, t("progressPage.coverage.seenKey")],
    [styles.swatchUnseen, t("progressPage.coverage.unseenKey")],
  ] as const;

  return (
    <View style={p.key}>
      {keys.map(([swatch, name]) => (
        <View key={name} style={p.keyItem}>
          <View style={[styles.swatch, swatch]} />
          <Text style={p.keyText}>{name}</Text>
        </View>
      ))}
    </View>
  );
}

/**
 * PACK COVERAGE (board Pg53DCover): per difficulty, the share of the pack's
 * items answered at least once and the share SOLID now, as one bar each
 * with a key. It is always now, whatever the window. The names, key and
 * caption are there at once; the figures and bars are flat blocks while
 * loading, one row per difficulty.
 */
export function CoverageCard({
  coverage,
}: {
  /** Null while loading. */
  coverage: TierCoverage[] | null;
}) {
  const t = useTranslations();
  const rows: Row[] =
    coverage?.map((c) => ({ ...c, name: tierName(c.tier, t) })) ??
    DIFFICULTIES.map((d) => ({
      tier: MAX_TIER[d],
      name: t(`difficulty.names.${d}`),
      size: 0,
      seen: 0,
      solid: 0,
    }));

  return (
    <View style={p.card}>
      <Text accessibilityRole="header" style={p.name}>
        {t("progressPage.coverage.name")}
      </Text>
      <CoverageKey />
      <View style={styles.tiers}>
        {rows.map((r) => (
          <TierRow key={r.tier} row={r} loading={!coverage} />
        ))}
      </View>
      <Caption
        caption={t("progressPage.coverage.caption")}
        meaning={t("progressPage.coverage.meaning", {
          typingRace: t("modes.typing-race"),
        })}
      />
    </View>
  );
}

/** A difficulty's figures line and its bar, whose heights its loading blocks take. */
const STAT_LINE = 16;
const BAR_H = 22;

const styles = StyleSheet.create({
  tiers: { gap: 12 },
  tier: { gap: 5 },
  tierHead: { gap: 2 },
  tierName: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 1,
    color: colors.ink,
  },
  stat: {
    fontFamily: fonts.pixel,
    fontSize: 12,
    lineHeight: STAT_LINE,
    letterSpacing: 1,
    color: colors.softInk,
  },
  statBlock: { width: 180, height: STAT_LINE },
  bar: {
    flexDirection: "row",
    height: BAR_H,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  barBlock: { height: BAR_H },
  solid: { backgroundColor: colors.ink },
  seen: { backgroundColor: colors.player },
  swatch: { width: 10, height: 10 },
  swatchSolid: { backgroundColor: colors.ink },
  swatchSeen: {
    backgroundColor: colors.player,
    borderWidth: 2,
    borderColor: colors.ink,
  },
  swatchUnseen: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.ink,
  },
});
