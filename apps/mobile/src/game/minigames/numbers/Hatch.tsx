import { FUSE_SEGMENTS } from "@fluency-arcade/core/config/game";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import {
  type Traveller,
  travellerFace,
} from "@fluency-arcade/core/game/minigames/numbers/ticketOffice";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { useReduceMotion } from "@/lib/useReduceMotion";
import { colors } from "@/theme/theme";

import type { useSpokenWord } from "../listening/useSpokenWord";
import {
  BUBBLE,
  BUBBLE_SIDE,
  bubbleLeft,
  bubbleMaxWidth,
  bubbleScale,
  pt,
  standing,
  WINDOW_X,
} from "./sceneLayout";
import { SpeechBubble } from "./SpeechBubble";
import { Stepping } from "./Stepping";
import { TravellerSprite } from "./TravellerSprite";

/** The patience bar's segments: two of the fuse's each. */
const PATIENCE = FUSE_SEGMENTS / 2;

/** Patience left at or under this many segments shows red. */
const PATIENCE_LOW = 3;

/**
 * The traveller at the kiosk's window for one round: they walk up from the
 * queue (`walkUp`; the first is already there) and ask aloud (`spoken`, the
 * round's saying), and their speech bubble holds REPLAY and SLOWER, the
 * words written out for a pack with number spelling (#878), and their
 * patience, the fuse. Once the round is over the bubble shows what they
 * said, and they hop when served or go cross. `folded` (the keyboard up on
 * a short phone): REPLAY and SLOWER are beside the ticket, and the bubble
 * stands beside the traveller, over the kiosk, as the scene has no room
 * over their head (#1173). Mount it once per round.
 */
export function Hatch({
  state,
  fuseLit,
  who,
  walkUp,
  spoken,
  scene,
  floor,
  folded,
}: {
  state: DuelState;
  fuseLit: number;
  who: Traveller;
  walkUp: boolean;
  spoken: ReturnType<typeof useSpokenWord>;
  /** The scene's size, once laid out. */
  scene: { width: number; height: number };
  /** The ground line's height over the scene's bottom, in art rows. */
  floor: number;
  folded: boolean;
}) {
  const { round, phase, outcome, promptSpoken } = state;
  const face = travellerFace({
    phase,
    outcome,
    speaking: spoken.speaking,
    fuseLit,
  });
  const still = useReduceMotion();
  // Walking up from the queue until they reach the window.
  const [walking, setWalking] = useState(walkUp);
  // The bubble's size as laid out: a short scene draws it smaller to fit, a narrow one further left.
  const [bubble, setBubble] = useState({ width: 0, height: 0 });
  // Folded, the scene has no room over the head: the bubble stands beside them.
  const scale = folded ? 1 : bubbleScale(scene.height, floor, bubble.height);
  const shown = walking && !still ? "walk" : face;
  const atWindow = { ...standing(WINDOW_X), zIndex: 7 };
  // Keyed by face, so a hop or a fume plays from its start.
  const sprite = <TravellerSprite key={shown} who={who} face={shown} />;

  return (
    <>
      {walkUp ? (
        <Stepping
          from={36}
          ms={480}
          steps={6}
          style={atWindow}
          onEnd={() => setWalking(false)}
        >
          {sprite}
        </Stepping>
      ) : (
        <View style={atWindow}>{sprite}</View>
      )}
      <View
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;

          setBubble({ width, height });
        }}
        style={
          folded
            ? styles.side
            : [
                styles.bubble,
                {
                  left: bubbleLeft(scene.width, bubble.width * scale),
                  maxWidth:
                    bubbleMaxWidth(scene.width, !!round.written) / scale,
                  transform: [{ scale }],
                },
              ]
        }
      >
        <SpeechBubble
          state={state}
          spoken={spoken}
          folded={folded}
          sceneWidth={scene.width}
          patience={<Patience lit={fuseLit} waiting={!promptSpoken} />}
        />
      </View>
    </>
  );
}

/** The traveller's patience: the fuse, ten segments running down from the right, outlined until the prompt has been said once. */
function Patience({ lit, waiting }: { lit: number; waiting: boolean }) {
  const t = useTranslations();
  const on = Math.ceil(lit / 2);
  const fill = on <= PATIENCE_LOW ? colors.rival : colors.accent;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t("timeLeftAria")}
      accessibilityValue={{ min: 0, max: FUSE_SEGMENTS, now: lit }}
      style={styles.patience}
    >
      {/* Index keys: the segments are fixed while shown. */}
      {Array.from({ length: PATIENCE }, (_, i) => (
        <View
          key={i}
          style={[
            styles.segment,
            i < on && (waiting ? styles.waiting : { backgroundColor: fill }),
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    position: "absolute",
    bottom: pt(60 + BUBBLE.feet),
    zIndex: 11,
    alignItems: "flex-start",
    gap: 6,
    // Drawn smaller from over the traveller's head.
    transformOrigin: "left bottom",
  },
  // Beside the traveller, ending at their window, over the kiosk.
  side: {
    position: "absolute",
    bottom: pt(BUBBLE_SIDE.feet),
    left: pt(BUBBLE_SIDE.left),
    width: pt(WINDOW_X - BUBBLE_SIDE.left) - BUBBLE_SIDE.tail,
    zIndex: 11,
    alignItems: "flex-end",
    gap: 6,
  },
  patience: {
    flexDirection: "row",
    gap: 3,
    padding: 3,
    backgroundColor: colors.ink,
  },
  segment: { width: 11, height: 8, backgroundColor: colors.muted },
  // Before the prompt has been said once, the patience waits, outlined.
  waiting: {
    backgroundColor: colors.ink,
    borderWidth: 2,
    borderColor: colors.accent,
  },
});
