import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { DeckArt } from "./DeckArt";
import { deckStyles as s } from "./deckStyles";
import { StudyButton } from "./StudyButton";
import type { AppExercise } from "./studyDrill";

/**
 * One deck: its pixel cards and name, what it holds (`children`), and
 * STUDY with the session's size (`words`, null while the shelf is read)
 * and the deck's exercise list.
 * `lit` is the deck to study first, `off` one with nothing in it, whose
 * STUDY is disabled with `offLabel` saying why.
 */
export function Deck({
  set,
  lit,
  off,
  offLabel,
  words,
  listOpen,
  busy,
  onStudy,
  children,
}: {
  set: StudySet;
  lit: boolean;
  off: boolean;
  offLabel?: string;
  words: number | null;
  /** Its exercise list opens at once (DUE, from the Wordbook). */
  listOpen?: boolean;
  busy: boolean;
  onStudy: (exercise: AppExercise) => void;
  children: ReactNode;
}) {
  const t = useTranslations();

  return (
    <View style={[s.deck, lit && s.on, off && s.dim]}>
      <View style={s.name}>
        <DeckArt set={set} lit={!off} />
        <Text accessibilityRole="header" style={s.nameText}>
          {t(`study.sets.${set}`)}
        </Text>
      </View>
      {children}
      <StudyButton
        set={set}
        words={words}
        lit={lit}
        off={off}
        offLabel={offLabel}
        listOpen={listOpen}
        busy={busy}
        onStudy={onStudy}
      />
    </View>
  );
}

/** A deck's count and what it counts; with `n` null, a bar of the same size while it is read (`waiting`), else the empty row. */
export function Count({
  n,
  none,
  words,
  waiting = true,
}: {
  n: number | null;
  none: boolean;
  words: string;
  waiting?: boolean;
}) {
  return (
    <View style={s.count}>
      {n === null ? (
        waiting && <View style={s.waiting} />
      ) : (
        <>
          <Text style={[s.countNumber, none && s.none]}>{n}</Text>
          <Text style={s.words}>{words}</Text>
        </>
      )}
    </View>
  );
}
