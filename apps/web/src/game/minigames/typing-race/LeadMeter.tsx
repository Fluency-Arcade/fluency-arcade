import { AVALANCHE } from "@fluency-arcade/core/config/game";
import { useTranslations } from "next-intl";

import a from "./avalanche.module.css";

const PIPS = Array.from({ length: AVALANCHE.maxLead }, (_, i) => i);

/**
 * Avalanche run's lead meter (#940): a pip for each word Stik is ahead of the
 * snow. Lit pips blink red while the snow is close; after a wrong word the
 * pip a right one would have lit flashes red. Pips only: the name is for
 * screen readers (#962).
 */
export function LeadMeter({
  pips,
  danger,
  slipped,
  className = "",
}: {
  pips: number;
  danger: boolean;
  slipped: boolean;
  className?: string;
}) {
  const t = useTranslations();

  const missed = Math.min(pips, AVALANCHE.maxLead - 1);

  return (
    <span
      role="img"
      aria-label={t("race.leadAria", { n: pips, max: AVALANCHE.maxLead })}
      className={`${a.meter} ${danger ? a.danger : ""} ${className}`}
    >
      {PIPS.map((i) => (
        <span
          key={i}
          className={`${a.pip} ${i < pips ? a.lit : ""} ${slipped && i === missed ? a.missed : ""}`}
        />
      ))}
    </span>
  );
}
