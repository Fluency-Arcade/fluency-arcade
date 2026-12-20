import type { DuelState } from "@fluency-arcade/core/game/duel";
import { numberKindOf } from "@fluency-arcade/core/game/minigames/numbers/numberPrompts";
import type { ReactNode } from "react";
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
} from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { PixelArt } from "@/components/ui/PixelArt";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { ListenIcon } from "../listening/ListenIcon";
import type { useSpokenWord } from "../listening/useSpokenWord";
import { bubbleMaxWidth } from "./sceneLayout";

/** REPLAY's tail, down to the traveller: its ink edge, and the bubble's fill inside. */
const TAIL = {
  px: 4,
  ink: ["10001", "10110", "11000"],
  fill: ["01110", "01000", "00000"],
} as const;

/** The largest a written round's words are drawn, shrinking with a narrow bubble so the longest still fits (#880). */
const WORDS_SIZE = 18;

/**
 * What the traveller's speech bubble holds for one round: the words written
 * out over SLOWER and REPLAY for a pack with number spelling (#878), at
 * least two lines high so REPLAY and the patience never move; with no voice
 * for the language, the words in REPLAY's place and no SLOWER; then the
 * patience. Once the round is over, only what they said, edged green when
 * served or red when not.
 */
export function SpeechBubble({
  state,
  spoken,
  sceneWidth,
  patience,
}: {
  state: DuelState;
  spoken: ReturnType<typeof useSpokenWord>;
  sceneWidth: number;
  patience: ReactNode;
}) {
  const { round, phase, outcome } = state;
  const { prompt } = round;
  const live = phase === "playing";
  const { voiceless } = spoken;
  const wordsSize = Math.min(WORDS_SIZE, bubbleMaxWidth(sceneWidth, true) / 8);

  if (outcome && !live) {
    return (
      <View
        style={[
          styles.say,
          outcome.reason === "correct" ? styles.hit : styles.miss,
        ]}
      >
        <LangText t={prompt} style={[styles.words, { fontSize: wordsSize }]} />
      </View>
    );
  }

  return (
    <>
      {round.written && (
        <View style={[styles.say, styles.written]}>
          <LangText
            t={prompt}
            style={[styles.words, { fontSize: wordsSize }]}
          />
        </View>
      )}
      {/* With no voice, written words need no REPLAY standing in for them. */}
      {!(voiceless && round.written) && (
        <Sayings
          state={state}
          spoken={spoken}
          words={[styles.words, { fontSize: wordsSize }]}
        />
      )}
      {patience}
    </>
  );
}

/** REPLAY with SLOWER over it while the round is live, or with no voice for the language, the words in REPLAY's place and no SLOWER. */
function Sayings({
  state,
  spoken,
  words,
}: {
  state: DuelState;
  spoken: ReturnType<typeof useSpokenWord>;
  words: StyleProp<TextStyle>;
}) {
  const t = useTranslations();
  const { round, phase } = state;
  const { speaking, say, saySlower, voiceless } = spoken;
  const canSay = phase === "playing" && !voiceless;
  const kind = numberKindOf(round);

  return (
    <View style={styles.sayings}>
      {!voiceless && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("listening.slowerAria")}
          accessibilityState={{ disabled: !canSay }}
          disabled={!canSay}
          onPress={saySlower}
          style={({ pressed }) => [styles.say, pressed && styles.pressed]}
        >
          <Text style={styles.label}>{t("listening.slower")}</Text>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          voiceless ? undefined : t(`numbers.replayAria.${kind}`)
        }
        accessibilityState={{ disabled: !canSay }}
        disabled={!canSay}
        onPress={say}
        style={({ pressed }) => [styles.say, pressed && styles.pressed]}
      >
        {voiceless ? (
          <LangText t={round.prompt} style={words} />
        ) : (
          <>
            <ListenIcon saying={speaking} px={1.5} color={colors.ink} />
            <Text style={styles.label}>{t("listening.replay")}</Text>
          </>
        )}
        <Tail />
      </Pressable>
    </View>
  );
}

/** The bubble's tail under REPLAY, down to the traveller. */
function Tail() {
  return (
    <View style={styles.tail}>
      <PixelArt rows={TAIL.ink} px={TAIL.px} color={colors.ink} />
      <View style={StyleSheet.absoluteFill}>
        <PixelArt rows={TAIL.fill} px={TAIL.px} color={colors.board} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  say: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(4, colors.night),
  },
  pressed: { backgroundColor: colors.accentPale },
  // SLOWER over REPLAY: the platform is cropped at the right.
  sayings: { alignItems: "flex-start", gap: 8 },
  label: {
    fontFamily: fonts.pixelBold,
    fontSize: 15,
    letterSpacing: 1,
    color: colors.ink,
  },
  words: { flexShrink: 1, color: colors.ink },
  // Over SLOWER, at least two lines high.
  written: {
    alignSelf: "stretch",
    minHeight: 2 * 21 + 8 + 2 * BORDER,
    paddingVertical: 4,
  },
  hit: { borderColor: colors.playerInk },
  miss: { borderColor: colors.rivalInk },
  tail: { position: "absolute", bottom: -16, left: 14 },
});
