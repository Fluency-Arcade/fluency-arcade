import type {
  Avalanche,
  SledPose,
} from "@fluency-arcade/core/game/minigames/typing-race/avalanche";
import { useTranslations } from "next-intl";
import type { CSSProperties, ReactNode } from "react";

import { LeadMeter } from "./LeadMeter";

import game from "@/features/duel/game.module.css";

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
 * checkpoint and CAUGHT! when the wave reaches him. Over it (#940): the lead
 * meter, a +1 for each word typed right, the streak chip, GO's snow puff, a
 * shake and a red edge while the snow is close, and a white flash on CAUGHT!.
 * `still` before GO, with no lead meter yet (#962); the meter sits over the
 * scene, so nothing moves when it appears.
 */
export function AvalancheScene({
  chase,
  pose,
  steeper,
  popped,
  pips,
  danger,
  word,
  streak,
  puff,
  still,
  children,
}: {
  chase: Avalanche;
  pose: SledPose;
  steeper: number;
  popped: boolean;
  pips: number;
  danger: boolean;
  word: { key: number; right: boolean } | null;
  streak: number;
  puff: boolean;
  still: boolean;
  /** What counts down over the scene before GO. */
  children?: ReactNode;
}) {
  const t = useTranslations();

  const style = { "--lead": chase.lead } as CSSProperties;
  const shake = popped ? a.caught : danger ? a.shaking : "";

  return (
    <div className={`${a.scene} ${still ? a.still : ""}`} style={style}>
      <div className={`${a.art} ${shake}`} aria-hidden="true">
        <Mountain />
        {steeper > 0 && <span className={`${a.sprite} ${a.flag}`} />}
        <Wave surge={pose === "tumble"} />
        {pose === "cheer" && <span className={a.speed} />}
        {puff && <span className={a.puff} />}
        <Sled pose={pose} />
        {word?.right && (
          <span key={word.key} className={a.plusOne}>
            {t("race.plusOne")}
          </span>
        )}
        {danger && <span className={a.edge} />}
        {popped && <span className={a.flash} />}
      </div>
      {!still && (
        <LeadMeter
          pips={pips}
          danger={danger}
          slipped={word?.right === false}
          className={a.sceneMeter}
        />
      )}
      <div role="status" className={a.calls}>
        {steeper > 0 && (
          <span className={a.band}>
            <b>{t("race.steeper")}</b>
            <span>{t("race.checkpoint", { n: steeper })}</span>
          </span>
        )}
        {streak > 0 && (
          <span key={streak} className={a.streak}>
            {t("race.streak", { n: streak })}
          </span>
        )}
        {popped && <span className={a.pop}>{t("race.caughtPop")}</span>}
      </div>
      {children}
    </div>
  );
}

/**
 * Game over's strip over the result: Stik dusted with snow beside the wave
 * that caught him, the only way a run ends (#923).
 */
export function AvalancheStrip() {
  return (
    <div
      className={`${game.overStrip} ${a.scene} ${a.still} ${a.strip}`}
      aria-hidden="true"
    >
      <div className={a.art}>
        <Mountain />
        <Wave surge={false} />
        <Sled pose="dusted" />
      </div>
    </div>
  );
}
