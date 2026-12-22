import type { Traveller } from "@fluency-arcade/core/game/minigames/numbers/ticketOffice";
import type { ReactNode } from "react";
import { Animated, Image, StyleSheet, View } from "react-native";

import { heldRange } from "@/lib/pixelSteps";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useSpriteClock } from "@/lib/useSpriteClock";

import clock from "../../../../assets/brand/ticket-office/clock.png";
import kioskBack from "../../../../assets/brand/ticket-office/kiosk-back.png";
import kioskFront from "../../../../assets/brand/ticket-office/kiosk-front.png";
import roof from "../../../../assets/brand/ticket-office/roof.png";
import rope from "../../../../assets/brand/ticket-office/rope.png";
import shutterArt from "../../../../assets/brand/ticket-office/shutter.png";
import world from "../../../../assets/brand/ticket-office/world.png";
import {
  BACK_ROW_FEET,
  GROUND,
  placed,
  pt,
  QUEUE_SPOTS,
  QUEUE_STEP,
  standing,
  WORLD,
} from "./sceneLayout";
import { Stepping } from "./Stepping";
import { TravellerSprite } from "./TravellerSprite";

/** The shutter's box over the kiosk's window, and how it rolls up over the countdown (the web's `shutterUp`). */
const SHUTTER = {
  top: -71,
  left: 14,
  width: 72,
  height: 35,
  ms: 2600,
  steps: 13,
};

/**
 * The platform (round 63, option A final, `Tk63AF*Phone`): the world (the
 * train, the canopy's posts, the departure board), the hanging clock, the
 * kiosk with Stik in it and its shutter while `shutter` is down (rolling up
 * while `opening`), the rope, then the travellers (`people`). Everything
 * stands on the ground line `floor` art rows over the scene's bottom, so
 * the art is cropped at the right and the top. `roof` hangs the canopy with
 * its bunting along the scene's top, unless `awning` is off (the keyboard up
 * on a short phone, #1173): then the scene crops at its top, never over a
 * traveller's face.
 */
export function Platform({
  floor,
  shutter,
  opening = false,
  stik,
  people,
  rope: roped = true,
  awning = true,
}: {
  floor: number;
  shutter: boolean;
  opening?: boolean;
  /** Stik behind the kiosk's window. */
  stik: ReactNode;
  /** On the platform: the queue, who is at the window, the bubble, the points. */
  people: ReactNode;
  /** The rope the queue doubles back along; game over keeps none. */
  rope?: boolean;
  /** The canopy's awning along the top; off where the scene is too short for it and the travellers. */
  awning?: boolean;
}) {
  return (
    <>
      <View style={[styles.ground, { bottom: pt(floor - GROUND.below) }]}>
        <Image
          source={world}
          style={[placed(-WORLD.above, 0, 400, 300), { zIndex: 1 }]}
        />
        <Image
          source={clock}
          style={[placed(-106, 154, 24, 56), { zIndex: 2 }]}
        />
        <Image
          source={kioskBack}
          style={[placed(-100, 0, 100, 100), { zIndex: 3 }]}
        />
        <View style={[placed(-71, 28, 40, 44), { zIndex: 4 }]}>{stik}</View>
        <Image
          source={kioskFront}
          style={[placed(-100, 0, 100, 100), { zIndex: 5 }]}
        />
        {shutter && <Shutter opening={opening} />}
        {roped && (
          <Image source={rope} style={[placed(2, 0, 220, 20), { zIndex: 8 }]} />
        )}
        {people}
      </View>
      {awning && <Image source={roof} style={styles.roof} />}
    </>
  );
}

/** The kiosk's shutter, down; `opening`, it rolls up in steps, its slats rising out of sight. */
function Shutter({ opening }: { opening: boolean }) {
  const still = useReduceMotion();
  const rolled = useSpriteClock({
    ms: SHUTTER.ms,
    still: still || !opening,
    once: true,
  });
  const { top, left, width, height } = SHUTTER;

  return (
    <View style={[placed(top, left, width, height), styles.shutter]}>
      <Animated.Image
        source={shutterArt}
        style={{
          position: "absolute",
          left: pt(-left),
          bottom: pt(-36),
          width: pt(100),
          height: pt(100),
          transform: [
            {
              // Each step up as it starts, so the last leaves it out of sight.
              translateY: rolled.interpolate(
                heldRange(
                  Array.from(
                    { length: SHUTTER.steps },
                    (_, i) => (pt(-height) * (i + 1)) / SHUTTER.steps,
                  ),
                ),
              ),
            },
          ],
        }}
      />
    </View>
  );
}

/**
 * The travellers waiting behind the one at the window: two in row 1, the
 * rest doubling back along the rope in row 2, a step nearer. They wait in
 * turns, some tapping a foot, or all of them at rush hour. `steppedUp` is
 * the round they last stepped up one place in, as the front one walked to
 * the window.
 */
export function Queue({
  travellers,
  impatient = false,
  steppedUp,
}: {
  travellers: readonly Traveller[];
  impatient?: boolean;
  steppedUp?: number;
}) {
  return travellers.map((who, i) => {
    const { x, row } = QUEUE_SPOTS[i];
    const back = row === 2;
    const sprite = (
      <TravellerSprite
        who={who}
        face={impatient || i % 2 === 1 ? "wait" : "stand"}
      />
    );
    const style = {
      ...standing(x, back ? BACK_ROW_FEET : 0),
      zIndex: back ? 9 : 7,
    };
    // A spot per place in the queue, mounted afresh each round they step up.
    const key = `${String(steppedUp)}-${String(x)}`;

    return steppedUp === undefined ? (
      <View key={key} style={style}>
        {sprite}
      </View>
    ) : (
      // Row 2 runs the other way, so it steps up to the right.
      <Stepping
        key={key}
        from={back ? -QUEUE_STEP : QUEUE_STEP}
        ms={480}
        steps={6}
        style={style}
      >
        {sprite}
      </Stepping>
    );
  });
}

const styles = StyleSheet.create({
  ground: {
    position: "absolute",
    left: 0,
    width: pt(WORLD.width),
    height: pt(GROUND.above + GROUND.below),
  },
  shutter: { zIndex: 6, overflow: "hidden" },
  roof: {
    position: "absolute",
    top: 0,
    left: 0,
    zIndex: 10,
    width: pt(WORLD.width),
    height: pt(24),
  },
});
