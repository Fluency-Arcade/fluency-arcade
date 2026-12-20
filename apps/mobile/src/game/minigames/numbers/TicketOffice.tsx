import { stikReaction } from "@fluency-arcade/core/features/coach/stik";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import {
  queueAt,
  queueLength,
  travellerAt,
} from "@fluency-arcade/core/game/minigames/numbers/ticketOffice";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { Stik } from "@/features/coach/Stik";
import type { PlayAreaProps } from "@/game/controlsProps";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { BORDER, colors } from "@/theme/theme";

import { Hatch } from "./Hatch";
import { Platform, Queue } from "./Platform";
import { Points, SceneBands } from "./SceneBands";
import { FLOOR, openFloor, standing, WINDOW_X } from "./sceneLayout";
import { Stepping } from "./Stepping";
import { BlankTicket, Ticket } from "./Ticket";
import { TravellerSprite } from "./TravellerSprite";

/**
 * Ticket office (round 63, option A final, `Tk63AF*Phone`): Numbers played
 * at a station ticket kiosk. The platform fills the board between the HUD
 * and the ticket printing under it, from the ready screen (the shutter
 * down, the queue already waiting, the ticket greyed out) to the last round.
 */
export function TicketOffice({
  state,
  pack,
  fuseLit,
  onSubmit,
  onSpoken,
}: PlayAreaProps) {
  const { round, phase, outcome, rounds, fxKey } = state;
  // The round's number, so each round's ticket is fresh.
  const roundNo = rounds.length - (outcome ? 1 : 0);
  const waiting = phase === "idle" || phase === "countdown";
  const still = useReduceMotion();
  const stik = stikReaction(state, fuseLit);
  // The scene's size once laid out: a short one lowers the ground, and a
  // written round's bubble reaches its right edge.
  const [scene, setScene] = useState({ width: 0, height: 0 });
  const floor = scene.height ? openFloor(scene.height) : FLOOR.open;

  return (
    <View style={styles.office}>
      <View
        accessibilityElementsHidden={waiting}
        style={styles.scene}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;

          // Inside the top border: the platform and the bubble are placed within it.
          setScene({ width, height: height - BORDER });
        }}
      >
        <Platform
          floor={floor}
          shutter={waiting}
          opening={phase === "countdown"}
          stik={
            <Stik
              key={fxKey}
              // The app's Stik has no look around: he idles while the fuse runs low.
              pose={stik.pose === "wait" ? "idle" : stik.pose}
              reactMs={stik.reactMs}
              still={still}
            />
          }
          people={
            <>
              <Travellers state={state} />
              {!waiting && (
                <Hatch
                  key={`hatch-${String(roundNo)}`}
                  state={state}
                  fuseLit={fuseLit}
                  who={travellerAt(state.castSeed, roundNo)}
                  walkUp={roundNo > 0}
                  voices={pack.meta.target.voices}
                  scene={scene}
                  floor={floor}
                  onSpoken={onSpoken}
                />
              )}
              <Points state={state} />
            </>
          }
        />
        <SceneBands state={state} />
      </View>
      <View style={styles.strip}>
        <View style={styles.slot} />
        {waiting ? (
          <BlankTicket />
        ) : (
          <Ticket
            round={round}
            roundNo={roundNo}
            phase={phase}
            outcome={outcome}
            onSubmit={onSubmit}
          />
        )}
      </View>
    </View>
  );
}

/**
 * On the platform: the queue, who waits at the shutter before the first
 * round, and the one served last walking off past the kiosk.
 */
function Travellers({ state }: { state: DuelState }) {
  const { phase, outcome, rounds, castSeed, stage } = state;
  const roundNo = rounds.length - (outcome ? 1 : 0);
  const waiting = phase === "idle" || phase === "countdown";
  const rush = phase === "resolving" && Boolean(outcome?.stageCleared);
  const atWindow = { ...standing(WINDOW_X), zIndex: 7 };

  return (
    <>
      <Queue
        // At RUSH HOUR the next stage's longer queue is already here, impatient.
        travellers={queueAt(
          castSeed,
          roundNo,
          queueLength(rush ? stage + 1 : stage, "phone"),
        )}
        impatient={rush}
        steppedUp={phase === "playing" && roundNo > 0 ? roundNo : undefined}
      />
      {/* The first traveller waits at the shutter, then is served there. */}
      {waiting && (
        <View style={atWindow}>
          <TravellerSprite who={travellerAt(castSeed, roundNo)} face="stand" />
        </View>
      )}
      {phase === "playing" && roundNo > 0 && (
        <Stepping
          key={`leaving-${String(roundNo)}`}
          from={0}
          to={-38}
          ms={600}
          steps={8}
          gone
          style={atWindow}
        >
          <TravellerSprite
            who={travellerAt(castSeed, roundNo - 1)}
            face="walk"
            mirrored
          />
        </Stepping>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  office: { flex: 1 },
  scene: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: colors.ink,
    borderTopWidth: BORDER,
    borderColor: colors.ink,
  },
  // One height in every state, so the scene above never jumps.
  strip: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 170,
    paddingHorizontal: 10,
    paddingTop: 14,
    paddingBottom: 24,
    backgroundColor: colors.track,
    borderTopWidth: BORDER,
    borderColor: colors.ink,
  },
  slot: {
    position: "absolute",
    top: 0,
    alignSelf: "center",
    width: "92%",
    height: 10,
    backgroundColor: colors.night,
  },
});
