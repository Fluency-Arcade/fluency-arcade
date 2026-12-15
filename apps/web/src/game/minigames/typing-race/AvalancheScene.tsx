import type {
  Avalanche,
  SledPose,
} from "@fluency-arcade/core/game/minigames/typing-race/avalanche";
import { useTranslations } from "next-intl";
import type { CSSProperties, ReactNode } from "react";

import a from "./avalanche.module.css";

/** The mountain's three parallax layers: sky, hills and the slope Stik rides. */
function Mountain() {
  return (
    <>
      <span className={`${a.layer} ${a.sky}`} />
      <span className={`${a.layer} ${a.hills}`} />
      <span className={`${a.layer} ${a.ground}`} />
    </>
  );
}

/** The snow wave: its front, and two more churning behind it. */
function Wave({ surge }: { surge: boolean }) {
  return (
    <>
      <span className={`${a.sprite} ${a.wave} ${a.back} ${a.far}`} />
      <span className={`${a.sprite} ${a.wave} ${a.back}`} />
      <span className={`${a.sprite} ${a.wave} ${surge ? a.surge : ""}`} />
    </>
  );
}

/** Stik on his sledge, in a pose of the sprite sheet. */
function Sled({ pose }: { pose: SledPose }) {
  return <span className={`${a.sprite} ${a.stik} ${a[pose]}`} />;
}

/**
 * Avalanche run's scene band (board Av61A): the mountain scrolling as Stik
 * sledges, the snow wave behind him at the chase's gap, STEEPER! at a
 * checkpoint and CAUGHT! when the wave reaches him. `still` before GO.
 */
export function AvalancheScene({
  chase,
  pose,
  steeper,
  popped,
  still,
  children,
}: {
  chase: Avalanche;
  pose: SledPose;
  steeper: number;
  popped: boolean;
  still: boolean;
  /** Over the slope: the ready screen's START and settings. */
  children?: ReactNode;
}) {
  const t = useTranslations();

  const style = { "--lead": chase.lead } as CSSProperties;

  return (
    <div className={`${a.scene} ${still ? a.still : ""}`} style={style}>
      <div className={a.art} aria-hidden="true">
        <Mountain />
        {steeper > 0 && <span className={`${a.sprite} ${a.flag}`} />}
        <Wave surge={pose === "tumble"} />
        {pose === "cheer" && <span className={a.speed} />}
        <Sled pose={pose} />
      </div>
      <div role="status" className={a.calls}>
        {steeper > 0 && (
          <span className={a.band}>
            <b>{t("race.steeper")}</b>
            <span>{t("race.checkpoint", { n: steeper })}</span>
          </span>
        )}
        {popped && <span className={a.pop}>{t("race.caughtPop")}</span>}
      </div>
      {children}
    </div>
  );
}

/**
 * Game over's strip over the result: Stik cheering at the lodge when he got
 * away, or dusted with snow beside the wave when it caught him.
 */
export function AvalancheStrip({ caught }: { caught: boolean }) {
  return (
    <div
      className={`${a.scene} ${a.still} ${a.strip} ${caught ? "" : a.away}`}
      aria-hidden="true"
    >
      <div className={a.art}>
        <Mountain />
        {caught ? (
          <>
            <Wave surge={false} />
            <Sled pose="dusted" />
          </>
        ) : (
          <>
            <span className={`${a.sprite} ${a.lodge}`} />
            <Sled pose="cheer" />
          </>
        )}
      </div>
    </div>
  );
}
