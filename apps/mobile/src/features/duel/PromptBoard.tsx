import type { DuelState } from "@fluency-arcade/core/game/duel";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { PixelButton } from "@/components/ui/PixelButton";
import { colors, fonts } from "@/theme/theme";

import { Countdown } from "./Countdown";
import { FeedbackBand } from "./FeedbackBand";
import { FuseBar } from "./FuseBar";

/**
 * The middle of the board: START on the ready screen (over `ready`, when
 * given), then the countdown, then the prompt, its fuse and the feedback
 * band over it. A daily challenge's round has its PHRASE or WORD tag over
 * the prompt, and `beside` next to it (the daily quiz's speaker).
 */
export function PromptBoard({
  state,
  pack,
  fuseLit,
  onStart,
  ready,
  beside,
}: {
  state: DuelState;
  pack: PackShell;
  fuseLit: number;
  onStart: () => void;
  /** Under START on the ready screen: an arcade game's settings chips. */
  ready?: ReactNode;
  beside?: ReactNode;
}) {
  const t = useTranslations();
  const { phase, count } = state;
  const fuseActive = phase === "playing" || phase === "resolving";

  return (
    <View style={styles.area}>
      {phase === "idle" && (
        <View style={styles.ready}>
          <PixelButton
            label={t("start")}
            onPress={onStart}
            style={styles.start}
            labelStyle={styles.startLabel}
          />
          {ready}
        </View>
      )}
      {phase === "countdown" && <Countdown count={count} />}
      {fuseActive && (
        <>
          <RoundPrompt state={state} beside={beside} />
          <FuseBar lit={fuseLit} />
        </>
      )}
      <FeedbackBand state={state} pack={pack} />
    </View>
  );
}

/** The round's prompt, coloured by whose heart broke, with its gap and its translation. */
function RoundPrompt({
  state,
  beside,
}: {
  state: DuelState;
  beside?: ReactNode;
}) {
  const t = useTranslations();
  const { round, outcome } = state;
  const hit = outcome?.loser === "rival";
  const lost = outcome?.loser === "you";
  const tone = hit ? styles.hit : lost ? styles.miss : null;
  const prompt = (
    <LangText
      t={round.prompt}
      numberOfLines={round.prompt.reading == null ? 2 : 3}
      adjustsFontSizeToFit
      minimumFontScale={0.4}
      style={[styles.prompt, beside != null && styles.besideIt, tone]}
    />
  );

  return (
    <>
      {round.gap ? (
        <Text
          accessibilityLanguage={round.prompt.lang}
          numberOfLines={3}
          adjustsFontSizeToFit
          minimumFontScale={0.5}
          style={[
            styles.prompt,
            styles.sentence,
            { writingDirection: round.prompt.dir },
            tone,
          ]}
        >
          {round.gap.before}
          {/* A gap fills with the answer when the player gets it. */}
          <Text style={[styles.blank, hit && styles.hit]}>
            {hit ? round.reveal.text : " ".repeat(6)}
          </Text>
          {round.gap.after}
        </Text>
      ) : (
        <>
          {round.itemKind && (
            <Text style={styles.kind}>{t(`daily.kind.${round.itemKind}`)}</Text>
          )}
          {beside == null ? (
            prompt
          ) : (
            <View style={styles.promptRow}>
              {prompt}
              {beside}
            </View>
          )}
        </>
      )}
      {round.translation && (
        <LangText t={round.translation} style={styles.translation} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  area: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: 150,
    paddingHorizontal: 16,
    paddingTop: 8,
    // Room for the feedback band.
    paddingBottom: 60,
    overflow: "hidden",
  },
  // Room between START and the chips under it.
  ready: { alignItems: "center", gap: 22 },
  start: { minWidth: 180, minHeight: 60 },
  startLabel: { fontSize: 28, letterSpacing: 3 },
  prompt: {
    alignSelf: "stretch",
    fontSize: 40,
    color: colors.ink,
    textAlign: "center",
  },
  promptRow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    gap: 12,
  },
  // Beside a speaker the prompt takes what is left of the row.
  besideIt: { flex: 1 },
  kind: {
    fontFamily: fonts.pixel,
    fontSize: 12,
    letterSpacing: 2,
    color: colors.muted,
  },
  sentence: { fontFamily: fonts.words, fontSize: 30, lineHeight: 38 },
  hit: { color: colors.playerInk },
  miss: { color: colors.rivalInk },
  blank: { textDecorationLine: "underline" },
  translation: { fontSize: 16, color: colors.muted, textAlign: "center" },
});
