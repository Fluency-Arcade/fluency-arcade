import { answerHeight } from "@fluency-arcade/core/features/wordbook/answerTimes";
import type { SpeedSlot } from "@fluency-arcade/core/features/wordbook/speedLanes";
import { StyleSheet, View } from "react-native";

import { PixelArt } from "@/components/ui/PixelArt";
import { colors } from "@/theme/theme";

import { gameColour, GameMarker, MARKER } from "./GameMarker";

/** One game's line on a chart: its place in the page's games (its colour and marker), its name and its slots, oldest first. */
export type LaneSeries = { look: number; name: string; slots: SpeedSlot[] };

const MISSES_SHOWN = 3;

/** The line's weight (round 72 v2's slider). */
const LINE = 4;

/** The lines and their ✕ sit half a marker in from the lanes' ends, so the newest slot's marker never reaches the lane names. */
export const INSET = MARKER / 2;

/** A slot's x as a share of the series' width, and a time's y as a share of the plot's height from the top. */
const xOf = (i: number, count: number) => (i + 0.5) / count;
const yOf = (ms: number) => 1 - answerHeight(ms);

/** A miss: the web's 5 × 5 pixel ✕, 7pt wide. */
const CROSS = ["10001", "01010", "00100", "01010", "10001"] as const;

/** A miss: a small pixel ✕ under a speed lanes chart and in its key. */
export function MissCross() {
  return <PixelArt rows={CROSS} px={7 / 5} color={colors.wrongInk} />;
}

/** One game's line through its slots' typical speeds, a marker on each: a segment between each two points, turned to meet them. */
export function LaneLine({
  line,
  width,
  height,
}: {
  line: LaneSeries;
  /** The series' room, in points. */
  width: number;
  height: number;
}) {
  const count = line.slots.length;
  const colour = gameColour(line.look);
  const points = line.slots.flatMap(({ typicalMs: ms }, i) =>
    ms === null ? [] : [{ x: width * xOf(i, count), y: height * yOf(ms) }],
  );

  return (
    <View pointerEvents="none" style={styles.series}>
      {points.slice(1).map((p, i) => {
        const q = points[i] ?? p;
        const length = Math.hypot(p.x - q.x, p.y - q.y);

        return (
          <View
            key={p.x}
            style={[
              styles.segment,
              {
                left: (p.x + q.x - length) / 2,
                top: (p.y + q.y - LINE) / 2,
                width: length,
                backgroundColor: colour,
                transform: [
                  { rotate: `${String(Math.atan2(p.y - q.y, p.x - q.x))}rad` },
                ],
              },
            ]}
          />
        );
      })}
      {points.map((p) => (
        <View
          key={p.x}
          style={[
            styles.point,
            { left: p.x - MARKER / 2, top: p.y - MARKER / 2 },
          ]}
        >
          <GameMarker look={line.look} />
        </View>
      ))}
    </View>
  );
}

/** A game's misses as ✕ under the slot they fell in, at most three a slot. */
export function LaneMisses({
  line,
  width,
}: {
  line: LaneSeries;
  width: number;
}) {
  const count = line.slots.length;

  return line.slots.map((slot, i) =>
    slot.misses > 0 ? (
      <View
        // The slots are fixed while shown.
        key={i}
        style={[styles.slotMisses, { left: width * xOf(i, count) }]}
      >
        <View style={styles.crosses}>
          {Array.from(
            { length: Math.min(slot.misses, MISSES_SHOWN) },
            (_, j) => (
              <MissCross key={j} />
            ),
          )}
        </View>
      </View>
    ) : null,
  );
}

const styles = StyleSheet.create({
  series: {
    position: "absolute",
    top: 0,
    right: INSET,
    bottom: 0,
    left: INSET,
  },
  segment: { position: "absolute", height: LINE, borderRadius: LINE / 2 },
  point: { position: "absolute" },
  // No width, its ✕ centred on it: on the slot.
  slotMisses: { position: "absolute", top: 4, width: 0, alignItems: "center" },
  crosses: { flexDirection: "row", gap: 1 },
});
