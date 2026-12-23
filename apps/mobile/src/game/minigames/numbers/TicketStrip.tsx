import type { DuelState } from "@fluency-arcade/core/game/duel";
import { numberKindOf } from "@fluency-arcade/core/game/minigames/numbers/numberPrompts";
import { Platform, StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { BORDER, colors } from "@/theme/theme";

import { ListeningReplay } from "../listening/ListeningReplay";
import type { useSpokenWord } from "../listening/useSpokenWord";
import { BlankTicket, Ticket } from "./Ticket";

/**
 * The strip under the platform, the ticket printing in it: the ready
 * screen's blank ticket, then the round's. `folded` (the keyboard up on a
 * short phone, #1173): REPLAY and SLOWER fold to icons beside the ticket,
 * as Dance-off's beside its box (round 74), and the strip is only as tall
 * as the ticket and the line under it, so the scene keeps its room.
 * At EASY (#1248) the round's ticket is taller, its four answers two by
 * two, with room kept under it for IT WAS; the ready screen's blank one
 * keeps the boxes' one row, so stepping the difficulty moves nothing.
 */
export function TicketStrip({
  state,
  spoken,
  roundNo,
  waiting,
  folded,
  onSubmit,
}: {
  state: DuelState;
  /** The round's saying, shared with the traveller's bubble. */
  spoken: ReturnType<typeof useSpokenWord>;
  roundNo: number;
  /** The ready screen or the countdown: the blank ticket. */
  waiting: boolean;
  folded: boolean;
  onSubmit: (answer: string) => void;
}) {
  const t = useTranslations();
  const { round, phase, outcome } = state;
  const pick = round.options != null;
  const missed =
    !!outcome && phase !== "playing" && outcome.reason !== "correct";
  // Folded, the room under the ticket opens only for what shows there: IT WAS after a miss, or an iPhone's DONE (its number pad has no return key) while the round runs.
  const under =
    Platform.OS === "ios" && phase === "playing"
      ? UNDER.done
      : missed
        ? UNDER.itWas
        : UNDER.none;

  return (
    <View
      style={[
        styles.strip,
        pick && !waiting && styles.picking,
        folded && [styles.folded, { paddingBottom: under }],
      ]}
    >
      <View style={styles.slot} />
      {folded && !spoken.voiceless && (
        <ListeningReplay
          prompt={round.prompt}
          speaking={spoken.speaking}
          voiceless={false}
          live={phase === "playing"}
          say={spoken.say}
          saySlower={spoken.saySlower}
          folded
          replayAria={t(`numbers.replayAria.${numberKindOf(round)}`)}
        />
      )}
      {/* Always this wrapper, so the ticket's answer field keeps its focus as it folds. */}
      <View style={folded ? styles.grow : styles.wide}>
        {waiting ? (
          <BlankTicket sample={pick ? round : null} />
        ) : (
          <Ticket
            round={round}
            roundNo={roundNo}
            phase={phase}
            outcome={outcome}
            onSubmit={onSubmit}
            folded={folded}
          />
        )}
      </View>
    </View>
  );
}

/** Folded, the room under the ticket, in points: none, IT WAS's line, or an iPhone's DONE. */
const UNDER = { none: 8, itWas: 28, done: 48 } as const;

const styles = StyleSheet.create({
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
  // EASY's: IT WAS's line under the taller ticket, clear of the phone's edge.
  picking: { paddingBottom: 36 },
  // Folded: the icons beside the ticket, the strip as short as it can be, so the scene keeps the room.
  folded: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    minHeight: 0,
    paddingTop: 8,
  },
  wide: { alignSelf: "stretch" },
  grow: { flex: 1 },
  slot: {
    position: "absolute",
    top: 0,
    alignSelf: "center",
    width: "92%",
    height: 10,
    backgroundColor: colors.night,
  },
});
