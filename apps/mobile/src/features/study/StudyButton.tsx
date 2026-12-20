import { playedExercise } from "@fluency-arcade/core/features/study/studyExercises";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import { modeName } from "@fluency-arcade/core/game/modeName";
import { useRouter } from "expo-router";
import { type ComponentRef, useRef, useState } from "react";
import { View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelArt } from "@/components/ui/PixelArt";
import { PixelButton } from "@/components/ui/PixelButton";
import { useSettings } from "@/features/settings/SettingsProvider";
import { colors } from "@/theme/theme";

import { CARET_ROWS, EXERCISE_ROWS } from "./DeckArt";
import { deckStyles as s } from "./deckStyles";
import { type Anchor, ExerciseMenu } from "./ExerciseList";
import { APP_EXERCISES, type AppExercise } from "./studyDrill";

/**
 * A deck's STUDY with its exercise list beside it (boards Ex67CShelfPhone,
 * Ex67CMenuPhone): the exercise it plays, its glyph and STUDY N, and the ▾
 * that opens the list (`ExerciseMenu`). It plays the deck's remembered
 * exercise, or Flashcards while that drill has too few words (`words`, the
 * session's size; null while the shelf is read, so the deal decides). An
 * `off` deck has nothing to study: both parts are disabled, and `offLabel`
 * says why, and has no list, as on the web. `listOpen` opens the list at
 * once (from the Wordbook's PRACTISE N DUE), once the deck has read and
 * isn't `off`.
 */
export function StudyButton({
  set,
  words,
  lit,
  off,
  offLabel,
  listOpen = false,
  busy,
  onStudy,
}: {
  set: StudySet;
  words: number | null;
  lit: boolean;
  off: boolean;
  offLabel?: string;
  listOpen?: boolean;
  busy: boolean;
  onStudy: (exercise: AppExercise) => void;
}) {
  const t = useTranslations();
  const { studyExercise, setStudyExercise } = useSettings();
  // Opens once the deck has read: STUDY then reads STUDY N, so it is laid out again.
  const { split, at, open, close, onLayout } = useExerciseMenu(
    listOpen && words !== null && !off,
  );
  const deck = words === null ? null : { words, sentences: {} };
  const chosen = playedExercise(studyExercise[set], deck);
  // Flashcards or the deck's own choice, so always one the app offers.
  const played = APP_EXERCISES.find((e) => e === chosen) ?? "flashcards";
  const study =
    words !== null && words > 0
      ? t("study.studyCount", { n: words })
      : t("study.study");
  const look = [s.splitPart, !lit && s.outlined];

  return (
    <View ref={split} style={s.split} onLayout={onLayout}>
      <PixelButton
        label={study}
        icon={
          off ? undefined : (
            <PixelArt rows={EXERCISE_ROWS[played]} px={2} color={colors.ink} />
          )
        }
        accessibilityLabel={
          off
            ? offLabel
            : t("study.studyAria", {
                study,
                exercise: modeName(t, played).toUpperCase(),
              })
        }
        disabled={off || busy}
        onPress={() => onStudy(played)}
        style={[look, s.button]}
        labelStyle={s.buttonLabel}
      />
      <PixelButton
        icon={<PixelArt rows={CARET_ROWS} px={3} color={colors.ink} />}
        accessibilityLabel={t("study.chooseExercise")}
        expanded={!off && at != null}
        disabled={off || busy}
        onPress={open}
        style={[look, s.more]}
      />
      {!off && (
        <ExerciseMenu
          at={at}
          words={words}
          played={played}
          onPick={(exercise) => {
            setStudyExercise(set, exercise);
            close();
          }}
          onClose={close}
        />
      )}
    </View>
  );
}

/**
 * Where the exercise list opens (`at`, measured from STUDY; null while
 * closed). With `openAtOnce` it opens once STUDY is laid out, then drops
 * `deck` from the link, so the shelf shown again after a session doesn't
 * open it a second time.
 */
function useExerciseMenu(openAtOnce: boolean) {
  const router = useRouter();
  const split = useRef<ComponentRef<typeof View>>(null);
  const [at, setAt] = useState<Anchor | null>(null);
  const open = () =>
    split.current?.measureInWindow((x, y, _w, h) => setAt({ x, y, h }));

  return {
    split,
    at,
    open,
    close: () => setAt(null),
    onLayout: () => {
      if (openAtOnce) {
        open();
        router.setParams({ deck: undefined });
      }
    },
  };
}
