import { DIFFICULTIES, STUDY } from "@fluency-arcade/core/config/game";
import type { DueDeck as Due } from "@fluency-arcade/core/features/study/studyShelf";
import { practiceMinutes } from "@fluency-arcade/core/features/wordbook/dueToday";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import { Text } from "react-native";
import { useTranslations } from "use-intl";

import { ToggleRow } from "@/components/ui/ToggleRow";
import { useSettings } from "@/features/settings/SettingsProvider";

import { Count, Deck } from "./Deck";
import { deckStyles as s } from "./deckStyles";
import type { AppExercise } from "./studyDrill";

/**
 * DUE (board St58APhone): the cards due now in the chosen direction, about
 * how long a session takes at the account's average answer time and how
 * many more come due tomorrow. With none due its STUDY is off; a
 * brand-new account has no cards yet. `deck` is null while the shelf is
 * read, or when it couldn't be: STUDY still deals.
 */
export function DueDeck({
  deck,
  answerMs,
  waiting,
  listOpen,
  busy,
  onStudy,
}: {
  deck: Due | null;
  answerMs: number | null;
  /** False once the shelf couldn't be read: no count is coming. */
  waiting: boolean;
  /** Opened from the Wordbook's PRACTISE N DUE (`/study?deck=due`): its exercise list opens at once. */
  listOpen: boolean;
  busy: boolean;
  onStudy: (exercise: AppExercise) => void;
}) {
  const t = useTranslations();
  const n = deck ? deck.due.length : null;
  const has = n === null || n > 0;
  const meta =
    deck && n !== null && n > 0 && answerMs !== null
      ? t("study.dueMeta", {
          min: practiceMinutes(Math.min(n, STUDY.dueSession), answerMs),
          tomorrow: deck.tomorrow,
        })
      : deck && deck.tomorrow > 0
        ? t("study.tomorrow", { n: deck.tomorrow })
        : "";

  return (
    <Deck
      set="due"
      lit={has}
      off={!has}
      offLabel={
        deck?.cards === 0
          ? t("study.dueFreshAria")
          : t("study.dueNoneAria", { n: deck?.tomorrow ?? 0 })
      }
      words={n === null ? null : Math.min(n, STUDY.dueSession)}
      listOpen={listOpen}
      busy={busy}
      onStudy={onStudy}
    >
      {deck?.cards === 0 ? (
        <Text style={s.words}>{t("study.dueFresh")}</Text>
      ) : (
        <Count
          n={n}
          none={!has}
          waiting={waiting}
          words={has ? t("study.dueNow", { n: n ?? 0 }) : t("study.dueNone")}
        />
      )}
      <Text style={s.small}>{meta}</Text>
    </Deck>
  );
}

/**
 * NEW WORDS: the pack's words at the shared difficulty the account never
 * answered, the difficulty's switch, and STUDY. It is the lit deck when
 * nothing is due (`first`). `counts` is null while the shelf is read.
 */
export function NewDeck({
  counts,
  first,
  waiting,
  busy,
  onStudy,
}: {
  counts: Record<Difficulty, number> | null;
  first: boolean;
  /** False once the shelf couldn't be read: no count is coming. */
  waiting: boolean;
  busy: boolean;
  onStudy: (exercise: AppExercise) => void;
}) {
  const t = useTranslations();
  const { difficulty, setDifficulty } = useSettings();
  const n = counts ? counts[difficulty] : null;
  const none = n === 0;

  return (
    <Deck
      set="new"
      lit={first}
      off={none}
      offLabel={t("study.newNoneAria")}
      words={n === null ? null : Math.min(n, STUDY.newSession)}
      busy={busy}
      onStudy={onStudy}
    >
      <Count
        n={n}
        none={none}
        waiting={waiting}
        words={none ? t("study.newNone") : t("study.newCount", { n: n ?? 0 })}
      />
      <ToggleRow
        label={t("difficulty.label")}
        options={DIFFICULTIES.map((d) => ({
          value: d,
          label: t(`difficulty.names.${d}`),
        }))}
        value={difficulty}
        onChange={setDifficulty}
        onBoard
      />
      <Text style={s.small}>
        {t("study.perSession", { n: STUDY.newSession })}
      </Text>
    </Deck>
  );
}

/**
 * The deck a link opened study mode on, as on the web: SCENE, a story mode
 * scene's words (its STUDY step), or MISSED, a game over's missed words
 * (STUDY MISSED, #966). Its name, and how many words it deals.
 */
export type LinkedSet = { name: string; words: number } & (
  { set: "scene"; id: string } | { set: "missed"; itemIds: readonly string[] }
);

/** The linked deck, in the shelf's third place: all its words in one session, the lit deck. */
export function LinkedDeck({
  linked,
  busy,
  onStudy,
}: {
  linked: LinkedSet;
  busy: boolean;
  onStudy: (exercise: AppExercise) => void;
}) {
  const t = useTranslations();
  const { set, words, name } = linked;

  return (
    <Deck set={set} lit off={false} words={words} busy={busy} onStudy={onStudy}>
      <Count
        n={words}
        none={false}
        words={t(set === "scene" ? "study.sceneWords" : "study.missedWords", {
          n: words,
        })}
      />
      <Text style={s.small}>{name.toUpperCase()}</Text>
    </Deck>
  );
}
