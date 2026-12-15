import { langText } from "@fluency-arcade/core/game/types";
import type { LanguageInfo, Scene } from "@fluency-arcade/core/packs/types";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { Screen } from "@/components/Screen";
import { PixelButton } from "@/components/ui/PixelButton";
import { DuelFrame } from "@/features/duel/DuelFrame";
import { Speaker } from "@/features/sound/Speaker";
import { colors, fonts } from "@/theme/theme";

import { LineBefore, SpeakerChip } from "./LineBefore";
import { LineSquares } from "./LineSquares";
import { ArrowIcon, PauseGlyph } from "./StoryGlyphs";
import { useStorySteps } from "./StoryStepsProvider";
import { useSceneListen } from "./useSceneListen";

type Listen = ReturnType<typeof useSceneListen>;

/**
 * LISTEN (board St57BListen, at App · 390): the scene said one line at a
 * time, the line big in the target language with its English under it and
 * the line before it small above, a square per line, and PAUSE, REPLAY,
 * PREVIOUS and NEXT. The last line's NEXT goes back to the scene's page.
 * Opening it ticks the scene's LISTEN step.
 */
export function ListenScreen({
  scene,
  target,
  onBack,
}: {
  scene: Scene;
  target: LanguageInfo;
  onBack: () => void;
}) {
  const t = useTranslations();
  const listen = useSceneListen(scene, target);
  const { mark } = useStorySteps();

  useEffect(() => {
    mark(scene.id, "listen");
  }, [mark, scene.id]);

  return (
    <Screen>
      <DuelFrame
        name={t("story.listen")}
        onBack={onBack}
        backLabel={t("nav.backAria")}
      >
        <View style={styles.board}>
          <LineSquares
            states={scene.lines.map((_, i) =>
              i < listen.index
                ? "heard"
                : i === listen.index
                  ? "now"
                  : "toCome",
            )}
            label={t("story.linesAria", {
              n: listen.index + 1,
              total: scene.lines.length,
            })}
          />
          <ListenThread scene={scene} target={target} listen={listen} />
          <ListenNav scene={scene} listen={listen} onBack={onBack} />
        </View>
      </DuelFrame>
    </Screen>
  );
}

/** The line before (small), the speaker, the line and its English, REPLAY and PAUSE. */
function ListenThread({
  scene,
  target,
  listen,
}: {
  scene: Scene;
  target: LanguageInfo;
  listen: Listen;
}) {
  const t = useTranslations();
  const line = scene.lines[listen.index];
  const before = listen.index > 0 ? scene.lines.at(listen.index - 1) : null;

  return (
    <View accessibilityLiveRegion="polite" style={styles.thread}>
      {before && <LineBefore line={before} target={target} />}
      <SpeakerChip speaker={line.speaker} />
      <LangText t={langText(target, line.target)} style={styles.line} />
      <Text style={styles.base}>{line.base}</Text>
      <View style={styles.controls}>
        <PixelButton
          label={t("story.replay")}
          icon={<Speaker on color={colors.ink} waveColor={colors.ink} />}
          onPress={listen.replay}
        />
        <PixelButton
          icon={<PauseGlyph playing={listen.playing} color={colors.ink} />}
          accessibilityLabel={
            listen.playing ? t("story.pause") : t("story.resume")
          }
          onPress={listen.toggle}
          style={styles.outlined}
        />
      </View>
    </View>
  );
}

/** PREVIOUS, the line's number and NEXT; the last line's NEXT goes back to the scene. */
function ListenNav({
  scene,
  listen,
  onBack,
}: {
  scene: Scene;
  listen: Listen;
  onBack: () => void;
}) {
  const t = useTranslations();
  const end = listen.index >= listen.last;

  return (
    <View style={styles.nav}>
      <PixelButton
        icon={<ArrowIcon to="previous" color={colors.ink} />}
        accessibilityLabel={t("story.previousAria")}
        disabled={listen.index === 0}
        onPress={listen.previous}
        style={styles.outlined}
      />
      <Text style={styles.lineOf}>
        {t("story.lineOf", {
          n: listen.index + 1,
          total: scene.lines.length,
        })}
      </Text>
      <PixelButton
        label={end ? t("story.backToScene") : t("story.next")}
        icon={end ? undefined : <ArrowIcon to="next" color={colors.ink} />}
        onPress={end ? onBack : listen.next}
        style={[styles.outlined, styles.next]}
        labelStyle={styles.navLabel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  board: { flex: 1, gap: 18, paddingHorizontal: 16, paddingTop: 30 },
  thread: { flex: 1, gap: 12, justifyContent: "center" },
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
    justifyContent: "center",
    gap: 12,
    marginTop: 8,
  },
  outlined: {
    backgroundColor: colors.board,
    borderColor: colors.ink,
    boxShadow: "none",
  },
  nav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingBottom: 16,
  },
  lineOf: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    letterSpacing: 2,
    color: colors.muted,
  },
  // The arrow after the label, as the web's NEXT.
  next: { flexDirection: "row-reverse" },
  navLabel: { fontSize: 15 },
});
