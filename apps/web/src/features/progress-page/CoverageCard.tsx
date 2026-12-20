import { DIFFICULTIES } from "@fluency-arcade/core/config/game";
import type { TierCoverage } from "@fluency-arcade/core/features/progress-page/packCoverage";
import { tierName } from "@fluency-arcade/core/features/wordbook/filterNames";
import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";

import { getTranslationsIn } from "@/i18n/shellTranslations";

import { Ring } from "./Ring";

import p from "./progress.module.css";

const share = (n: number, size: number) =>
  size > 0 ? Math.round((100 * n) / size) : 0;

/** One difficulty: its ring (SEEN outside, SOLID inside) with the seen share and SOLID's in it, its name and its items under. */
async function Tier({
  name,
  tier,
  locale,
}: {
  name: string;
  /** Null while loading. */
  tier: TierCoverage | null;
  /** The static shell's language, in the page's fallback; none is the course's. */
  locale?: InterfaceLang;
}) {
  const t = await getTranslationsIn(locale);

  return (
    <li className={p.medal}>
      <Ring
        size={118}
        thick={0.1}
        shares={
          tier
            ? [
                tier.seen / Math.max(1, tier.size),
                tier.solid / Math.max(1, tier.size),
              ]
            : [null, null]
        }
        label={
          tier &&
          t("progressPage.coverage.aria", {
            tier: name,
            seen: tier.seen,
            size: tier.size,
            solid: tier.solid,
          })
        }
        className={p.coverageRing}
      >
        {tier ? (
          <>
            <span className={p.coverageFigure}>
              {t("progressPage.percent", { n: share(tier.seen, tier.size) })}
            </span>
            <span className={p.under}>
              {t("progressPage.percent", { n: share(tier.solid, tier.size) })}{" "}
              <span className={p.solidSquare} />
            </span>
          </>
        ) : (
          <span className={`${p.block} ${p.coverageBlock}`} />
        )}
      </Ring>
      <span className={p.name}>{name}</span>
      {tier ? (
        <span className={p.size}>
          {t("progressPage.count", { n: tier.size })}
        </span>
      ) : (
        <span className={`${p.block} ${p.sizeBlock}`} />
      )}
    </li>
  );
}

/**
 * PACK COVERAGE (round 73, option B): a ring per difficulty, three across,
 * the share of its items seen (answered at least once) as the outer teal
 * arc and the share SOLID now as the inner ink one, with the SOLID / SEEN
 * key on the name line. It is always now, whatever the window. While
 * loading (`coverage` null) the rings are tracks and the figures flat
 * blocks.
 */
export async function CoverageCard({
  coverage,
  locale,
}: {
  coverage: TierCoverage[] | null;
  /** The static shell's language, in the page's fallback; none is the course's. */
  locale?: InterfaceLang;
}) {
  const t = await getTranslationsIn(locale);
  const tiers =
    coverage?.map((c) => ({ name: tierName(c.tier, t), tier: c })) ??
    DIFFICULTIES.map((d) => ({
      name: t(`difficulty.names.${d}`),
      tier: null,
    }));

  return (
    <section aria-labelledby="coverage-name" className={p.card}>
      <div className={p.cardHead}>
        <h2 id="coverage-name" className={p.name}>
          {t("progressPage.coverage.name")}
        </h2>
        <span className={p.key} aria-hidden="true">
          <span>
            <span className={p.swatchSolid} />
            {t("progressPage.names.solid")}
          </span>
          <span>
            <span className={p.swatchSeen} />
            {t("progressPage.names.seen")}
          </span>
        </span>
      </div>
      <ul className={p.tiers}>
        {tiers.map(({ name, tier }) => (
          <Tier key={name} name={name} tier={tier} locale={locale} />
        ))}
      </ul>
    </section>
  );
}
