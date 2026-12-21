import type { LangText as LangTextValue } from "@fluency-arcade/core/game/types";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { FuseBar } from "@/features/duel/FuseBar";
import type { PlayAreaProps } from "@/game/controlsProps";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { ListenIcon } from "./ListenIcon";
import { ListeningAnswer } from "./ListeningAnswer";
import { ListeningFeedback } from "./ListeningFeedback";
import { useSpokenWord } from "./useSpokenWord";

/**
 * Listening's board while a round is on (design round 32, layout E, as a
 * portrait screen draws it): REPLAY over SLOWER with the fuse under them,
 * the outcome in their place once the round is over, and the box to type
 * what was heard below (#804).
 */
export function ListeningPlayArea(props: PlayAreaProps) {
  const { state, onSubmit } = props;
  const { rounds, outcome } = state;
  const roundNo = rounds.length - (outcome ? 1 : 0);
  // Measured here, not per round, so a new round never starts in the tall
  // layout first; and on the whole board, whose height the short layout's
  // tighter spacing doesn't change, so it can't flip back. The round waits
  // until it is measured (null), so the first one doesn't flash the wrong
  // layout; the box doesn't, so it takes focus and opens the keyboard.
  const [short, setShort] = useState<boolean | null>(null);

  return (
    <View
      style={[styles.play, short && styles.playShort]}
      onLayout={(e) => setShort(e.nativeEvent.layout.height < COLUMN_HEIGHT)}
    >
      <View style={[styles.side, short && styles.sideShort]}>
        {/* Keyed by the round's number, so each round is said afresh. */}
        {short !== null && (
          <ListeningRound key={roundNo} {...props} short={short} />
        )}
      </View>
      <ListeningAnswer
        round={state.round}
        roundNo={roundNo}
        phase={state.phase}
        outcome={outcome}
        onSubmit={onSubmit}
      />
    </View>
  );
}

function ListeningRound({
  state,
  pack,
  fuseLit,
  onSpoken,
  short,
}: PlayAreaProps & { short: boolean }) {
  const { round, phase, outcome, promptSpoken } = state;
  const live = phase === "playing";
  const { speaking, say, saySlower, voiceless } = useSpokenWord(
    round.prompt,
    pack.meta.target.voices,
    onSpoken,
  );

  if (outcome && phase === "resolving") {
    return <ListeningFeedback state={state} short={short} />;
  }

  return (
    <>
      <View style={[styles.controls, short && styles.controlsRow]}>
        <ReplayButton
          word={round.prompt}
          speaking={speaking}
          voiceless={voiceless}
          live={live}
          say={say}
          short={short}
        />
        {!voiceless && (
          <SlowerButton live={live} saySlower={saySlower} short={short} />
        )}
      </View>
      <FuseBar lit={fuseLit} waiting={!promptSpoken} style={styles.fuse} />
    </>
  );
}

/** REPLAY: says the word again. With no voice for the language, it only shows the word, written where the speaker was, so the round can still be played. */
function ReplayButton({
  word,
  speaking,
  voiceless,
  live,
  say,
  short,
}: {
  word: LangTextValue;
  speaking: boolean;
  voiceless: boolean;
  live: boolean;
  say: () => void;
  /** Little room above the box: the speaker alone, its label left to the screen reader's. */
  short: boolean;
}) {
  const t = useTranslations();
  const pressable = live && !voiceless;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={voiceless ? undefined : t("listening.replayAria")}
      accessibilityState={{ disabled: !pressable }}
      disabled={!pressable}
      onPress={say}
      style={({ pressed }) => [
        styles.replay,
        speaking && styles.saying,
        pressed && styles.pressed,
      ]}
    >
      {voiceless ? (
        <LangText
          t={word}
          numberOfLines={4}
          adjustsFontSizeToFit
          style={styles.writtenPrompt}
        />
      ) : (
        <>
          <ListenIcon saying={speaking} px={short ? 4 : 5} color={colors.ink} />
          {!short && (
            <Text style={styles.replayLabel}>{t("listening.replay")}</Text>
          )}
        </>
      )}
    </Pressable>
  );
}

/** SLOWER: says it again at a slower rate, in REPLAY's style. */
function SlowerButton({
  live,
  saySlower,
  short,
}: {
  live: boolean;
  saySlower: () => void;
  short: boolean;
}) {
  const t = useTranslations();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("listening.slowerAria")}
      accessibilityState={{ disabled: !live }}
      disabled={!live}
      onPress={saySlower}
      style={({ pressed }) => [styles.slower, pressed && styles.pressed]}
    >
      <Text style={[styles.slowerLabel, short && styles.shortLabel]}>
        {t("listening.slower")}
      </Text>
    </Pressable>
  );
}

/**
 * The least room the board needs for REPLAY over SLOWER and the fuse, with
 * the speaker over REPLAY's label, above the box; with less (the keyboard up
 * on a small phone), REPLAY and SLOWER sit side by side, the spacing
 * tightens and the outcome is written smaller.
 */
const COLUMN_HEIGHT = 340;

const styles = StyleSheet.create({
  play: { flex: 1, gap: 18, padding: 16, paddingBottom: 20 },
  playShort: { gap: 10, paddingTop: 10, paddingBottom: 10 },
  side: { flex: 1, gap: 14 },
  sideShort: { gap: 8 },
  controls: { flex: 1, gap: 14 },
  // REPLAY and SLOWER side by side, as the web's strip has them.
  controlsRow: { flexDirection: "row" },
  replay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(6, colors.ink),
  },
  // SLOWER's label beside the speaker on a 320-wide phone.
  shortLabel: { fontSize: 16 },
  // While the word is being said.
  saying: { backgroundColor: colors.accent },
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
  replayLabel: {
    fontFamily: fonts.pixelBold,
    fontSize: 24,
    letterSpacing: 2,
    color: colors.ink,
  },
  slower: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 46,
    paddingHorizontal: 12,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(6, colors.ink),
  },
  slowerLabel: {
    fontFamily: fonts.pixelBold,
    fontSize: 20,
    letterSpacing: 2,
    color: colors.ink,
  },
  writtenPrompt: {
    alignSelf: "stretch",
    fontSize: 36,
    lineHeight: 42,
    color: colors.ink,
    textAlign: "center",
  },
  // The web's: the full width under REPLAY.
  fuse: { width: "100%", height: 12, marginTop: 0 },
});
