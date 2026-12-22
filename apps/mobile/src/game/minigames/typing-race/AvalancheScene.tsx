import type { avalancheView } from "@fluency-arcade/core/game/minigames/typing-race/avalancheView";
import { useState } from "react";
import { Animated, StyleSheet, View } from "react-native";

import {
  CHURN,
  pt,
  SKY,
  SLED_POSES,
  STIK_BOTTOM,
  STIK_X,
  STRIP_STIK_X,
  SURGE,
  waveLeft,
} from "./avalancheLayout";
import { AvalancheSprite } from "./AvalancheSprite";
import { LeadMeter, METER_WIDTH } from "./LeadMeter";
import { Mountain } from "./Mountain";
import { Edge, Flash, useShake } from "./SceneAlarm";
import { SceneCalls } from "./SceneCalls";
import { PlusOne, Puff, SpeedLines } from "./SceneFx";

type AvalancheView = ReturnType<typeof avalancheView>;

/** The snow wave with its front at `left`: the front, and two more churning behind it, each a beat apart. */
function Wave({
  left,
  surge,
  still,
}: {
  left: number;
  surge: boolean;
  still: boolean;
}) {
  return (
    <>
      <AvalancheSprite
        sheet="wave"
        x={left - 104}
        bottom={8}
        pose={CHURN}
        delayMs={240}
        still={still}
        zIndex={4}
      />
      <AvalancheSprite
        sheet="wave"
        x={left - 52}
        bottom={8}
        pose={CHURN}
        delayMs={360}
        still={still}
        zIndex={5}
      />
      <AvalancheSprite
        sheet="wave"
        x={left}
        bottom={8}
        pose={surge ? SURGE : CHURN}
        still={still}
        zIndex={6}
      />
    </>
  );
}

/**
 * Avalanche run's scene (round 61 option A, the web's `AvalancheScene` on a
 * phone): the mountain scrolling as Stik sledges, the snow wave behind him
 * at the chase's gap, the flag and STEEPER! at a checkpoint and CAUGHT! when
 * the wave reaches him. Over it: the lead meter, +1 for each word typed
 * right, the streak chip, GO's snow puff, a shake and a red edge while the
 * snow is close, and a white flash on CAUGHT!. `still` before GO, with no
 * lead meter. It takes the height the text leaves, never under 50 art
 * pixels, its art on the bottom edge, so a short scene crops the sky.
 */
export function AvalancheScene({
  view,
  still,
}: {
  view: AvalancheView;
  still: boolean;
}) {
  const [height, setHeight] = useState(0);
  const { chase, pose, steeper, popped, pips, danger, word, streak, puff } =
    view;
  const transform = useShake(danger, popped);

  return (
    <View
      onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      style={styles.scene}
    >
      <Animated.View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[StyleSheet.absoluteFill, { transform }]}
      >
        <Mountain still={still} />
        {steeper > 0 && (
          <AvalancheSprite
            sheet="flag"
            x={STIK_X + 30}
            bottom={17}
            pose={{ frame: 0, frames: 2, ms: 400 }}
            still={still}
            zIndex={2}
          />
        )}
        <Wave
          left={waveLeft(chase.lead)}
          surge={pose === "tumble"}
          still={still}
        />
        {pose === "cheer" && <SpeedLines />}
        {puff && <Puff />}
        <AvalancheSprite
          sheet="stik"
          x={STIK_X}
          bottom={STIK_BOTTOM}
          pose={SLED_POSES[pose]}
          still={still}
          zIndex={3}
        />
        {word?.right && <PlusOne key={word.key} />}
        {danger && <Edge />}
        {popped && <Flash />}
      </Animated.View>
      {!still && (
        <LeadMeter
          pips={pips}
          danger={danger}
          slip={word?.right === false ? word.key : null}
          style={{
            bottom: Math.max(0, Math.min(pt(100), height - 40)),
            left: pt(STIK_X + 28) - METER_WIDTH / 2,
          }}
        />
      )}
      <SceneCalls
        steeper={steeper}
        streak={streak}
        popped={popped}
        height={height}
      />
    </View>
  );
}

/**
 * Game over's strip over the result: Stik dusted with snow beside the wave
 * that caught him, the only way a run ends (#923).
 */
export function AvalancheStrip() {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.scene, styles.strip]}
    >
      <Mountain still />
      <Wave left={-20} surge={false} still />
      <AvalancheSprite
        sheet="stik"
        x={STRIP_STIK_X}
        bottom={STIK_BOTTOM}
        pose={SLED_POSES.dusted}
        still
        zIndex={3}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scene: {
    flexGrow: 1,
    flexShrink: 0,
    flexBasis: 0,
    minHeight: pt(50),
    overflow: "hidden",
    backgroundColor: SKY,
  },
  strip: { flexGrow: 0, flexBasis: "auto", height: pt(64), minHeight: 0 },
});
