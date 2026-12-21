import type { ImageSourcePropType } from "react-native";

import { Sprite } from "@/features/wordbies/Sprite";
import { useReduceMotion } from "@/lib/useReduceMotion";

import beats from "../../../../assets/brand/dance-off/beats.png";
import boom from "../../../../assets/brand/dance-off/boom.png";
import stik from "../../../../assets/brand/dance-off/stik-dance.png";
import { BEAT, BOOM, type Pose, pt, STIK } from "./danceFloor";

/** The web's Dance-off sheets (`apps/web/public/brand/dance-off/`), their frames side by side. */
const SHEETS = {
  stik: { source: stik, ...STIK },
  boom: { source: boom, ...BOOM },
  beat: { source: beats, ...BEAT },
} satisfies Record<
  string,
  { source: ImageSourcePropType; width: number; height: number; frames: number }
>;

/**
 * One sprite from a Dance-off sheet at (x, y) in the picture (art pixels,
 * its top left), showing a pose; held on its first frame with Reduce
 * Motion, as the web's loops stop. The floor is decoration: what happens is
 * said in text around it.
 */
export function DanceSprite({
  sheet,
  x,
  y,
  pose,
}: {
  sheet: keyof typeof SHEETS;
  x: number;
  y: number;
  pose: Pose;
}) {
  const reduceMotion = useReduceMotion();
  const { source, width, height, frames: across } = SHEETS[sheet];
  const { frame, frames = 1, ms = 0 } = pose;

  return (
    <Sprite
      source={source}
      frame={{ width: pt(width), height: pt(height) }}
      sheet={{ width: pt(width * across), height: pt(height) }}
      first={frame}
      frames={frames}
      ms={ms}
      still={reduceMotion || frames === 1}
      style={{ position: "absolute", left: pt(x), top: pt(y) }}
    />
  );
}
