import type { BreakdownGrammar } from "@fluency-arcade/core/features/story/scenes";
import { langText } from "@fluency-arcade/core/game/types";
import type { LanguageInfo, Scene } from "@fluency-arcade/core/packs/types";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { PixelButton } from "@/components/ui/PixelButton";
import { Speaker } from "@/features/sound/Speaker";
import { colors, fonts } from "@/theme/theme";

import { LineBefore, SpeakerChip } from "./LineBefore";
import { LineBreakdown } from "./LineBreakdown";
import { PauseGlyph } from "./StoryGlyphs";
import type { useSceneListen } from "./useSceneListen";

/**
 * The line before (small), the speaker, the line and its English, the
 * BREAKDOWN fold, and REPLAY, PAUSE and BREAKDOWN. The fold starts closed
 * and stays as the player left it from line to line; it takes the room
 * between the English and the buttons whether open or not, so nothing moves.
 */
export function ListenThread({
  scene,
  grammar,
  target,
  listen,
}: {
  scene: Scene;
  grammar: BreakdownGrammar[];
  target: LanguageInfo;
  listen: ReturnType<typeof useSceneListen>;
}) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const line = scene.lines[listen.index];
  const before = listen.index > 0 ? scene.lines.at(listen.index - 1) : null;

  return (
    <View style={styles.thread}>
      <View accessibilityLiveRegion="polite" style={styles.said}>
        {before && <LineBefore line={before} target={target} />}
        <SpeakerChip speaker={line.speaker} />
        <LangText t={langText(target, line.target)} style={styles.line} />
        <Text style={styles.base}>{line.base}</Text>
      </View>
      <View style={styles.fold}>
        {open && (
          <ScrollView key={listen.index}>
            <LineBreakdown line={line} grammar={grammar} target={target} />
          </ScrollView>
        )}
      </View>
      <View style={styles.controls}>
        <PixelButton
          label={t("story.replay")}
          icon={<Speaker on color={colors.ink} waveColor={colors.ink} />}
          onPress={listen.replay}
          style={styles.control}
          labelStyle={styles.controlLabel}
        />
        <PixelButton
          icon={<PauseGlyph playing={listen.playing} color={colors.ink} />}
          accessibilityLabel={
            listen.playing ? t("story.pause") : t("story.resume")
          }
          onPress={listen.toggle}
          style={[styles.control, styles.outlined]}
        />
        <PixelButton
          label={t("story.breakdown")}
          expanded={open}
          onPress={() => {
            setOpen(!open);
          }}
          style={[styles.control, styles.outlined, open && styles.opened]}
          labelStyle={[styles.controlLabel, open && styles.openedLabel]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  thread: { flex: 1, gap: 12 },
  said: { flexGrow: 1, gap: 12, justifyContent: "flex-end" },
  // The breakdown's room, kept when closed; a long one scrolls inside it.
  fold: { flexBasis: "40%", flexShrink: 1 },
  line: {
    fontSize: 30,
    lineHeight: 38,
    color: colors.ink,
    textAlign: "center",
  },
  base: {
    fontFamily: fonts.words,
    fontSize: 18,
    color: colors.softInk,
    textAlign: "center",
  },
  controls: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  // Narrower than the app's other buttons, so all three fit one row (as the web's phone width).
  control: { paddingHorizontal: 12 },
  controlLabel: { fontSize: 16, letterSpacing: 1 },
  outlined: {
    backgroundColor: colors.board,
    borderColor: colors.ink,
    boxShadow: "none",
  },
  // BREAKDOWN while its fold is open: ink, as the web's.
  opened: { backgroundColor: colors.ink },
  openedLabel: { color: colors.board },
});
