import { SCRIPT_LESSON } from "../../config/game.ts";
import { seededRandom, shuffle } from "../../lib/random.ts";
import type { ScriptLetter } from "../../packs/types.ts";
import { toneDrillRounds, type ToneSyllable } from "./tones.ts";

/** `/read?from=` when the topics screen's tile opened the lesson (#1343), in both apps: its last button then goes back there. */
export const FROM_LESSONS = "lessons";

/** What a letter's drill asks for: its meaning where it has one (a Chinese character, #1045), else its sound. */
export const answerOf = (letter: ScriptLetter): string =>
  letter.meaning ?? letter.sound;

/** Whether the letters make a chart, shown as a strip over the lesson: a closed set, not characters drilled by meaning (#1045). */
export const hasChart = (letters: readonly ScriptLetter[]): boolean =>
  letters.every((l) => l.meaning == null);

/** The lesson's groups in order: group n holds the letters numbered n, in chart order. */
export function scriptGroups(
  letters: readonly ScriptLetter[],
): ScriptLetter[][] {
  const groups: ScriptLetter[][] = [];

  for (const letter of letters) {
    (groups[letter.group - 1] ??= []).push(letter);
  }

  return groups;
}

/**
 * What is wrong with a pack's script lesson letters, for `pnpm check:packs`:
 * a letter listed twice, a group that isn't the one before or the next
 * (groups run 1, 2, 3… in chart order), a group with more letters than its
 * drill has rounds, or a first group with too few answers (sounds, or
 * meanings where the letters have them) to make four. Two letters may share
 * a sound (お and を are both o).
 */
export function scriptProblems(letters: readonly ScriptLetter[]): string[] {
  const problems: string[] = [];
  const seenLetters = new Set<string>();
  let group = 0;

  for (const l of letters) {
    if (seenLetters.has(l.letter)) {
      problems.push(`script.json "${l.letter}": letter listed twice`);
    }

    if (l.group !== group && l.group !== group + 1) {
      problems.push(
        `script.json "${l.letter}": group ${String(l.group)} after group ${String(group)}`,
      );
    }

    seenLetters.add(l.letter);
    group = l.group;
  }

  const groups = scriptGroups(letters);

  groups.forEach((g, i) => {
    if (g.length > SCRIPT_LESSON.drillRounds) {
      problems.push(
        `script.json: group ${String(i + 1)} has ${String(g.length)} letters, at most ${String(SCRIPT_LESSON.drillRounds)} fit its drill`,
      );
    }
  });

  const first = new Set(groups.at(0)?.map(answerOf)).size;

  if (first < SCRIPT_LESSON.answers) {
    problems.push(
      `script.json: group 1 has ${String(first)} answers, at least ${String(SCRIPT_LESSON.answers)} needed`,
    );
  }

  return problems;
}

/** One drill round: the letter shown and the answers to pick from, in the order shown. */
export interface DrillRound {
  letter: ScriptLetter;
  options: string[];
}

/**
 * Group `group`'s drill (0-based): `SCRIPT_LESSON.drillRounds` rounds, its
 * letters in shuffled passes, so each is asked at least once and none twice
 * running (but in a group of one). Each round's wrong answers are other
 * answers (`answerOf`) from this group and the earlier ones, each offered once. The same
 * seed deals the same rounds.
 */
export function drillRounds(
  groups: readonly ScriptLetter[][],
  group: number,
  seed: string,
): DrillRound[] {
  const random = seededRandom(seed);
  const letters = groups.at(group) ?? [];
  const asked: ScriptLetter[] = [];

  while (letters.length > 0 && asked.length < SCRIPT_LESSON.drillRounds) {
    const pass = shuffle(letters, random);

    // A pass that would open on the letter just asked starts one later.
    if (letters.length > 1 && pass[0] === asked.at(-1)) {
      pass.push(...pass.splice(0, 1));
    }

    asked.push(...pass);
  }

  const known = groups.slice(0, group + 1).flat();

  return asked.slice(0, SCRIPT_LESSON.drillRounds).map((letter) => {
    const answer = answerOf(letter);
    const wrong = shuffle(
      [...new Set(known.map(answerOf))].filter((a) => a !== answer),
      random,
    ).slice(0, SCRIPT_LESSON.answers - 1);

    return { letter, options: shuffle([answer, ...wrong], random) };
  });
}

/** What a lesson is made of: its letters' groups, whether it opens on tones, and what the tone drill plays. */
export interface ScriptCourse {
  groups: readonly ScriptLetter[][];
  tones: boolean;
  /** None skips the tone drill: no voice for the language (#1045). */
  syllables: readonly ToneSyllable[];
}

/**
 * The lesson's steps (groups 0-based): TONES and their drill where the pack
 * has tones (#1045), then a group's MEET, its drill, and the end (HANGUL
 * DONE). In a drill `round` is the round shown and `picks` the answers
 * picked so far, one per round (a tone by its number); a round whose pick is
 * in is judged, and shows right or wrong until `next`.
 */
export type ScriptLessonState =
  | { step: "tones" }
  | {
      step: "toneDrill";
      rounds: ToneSyllable[];
      round: number;
      picks: string[];
    }
  | { step: "meet"; group: number }
  | {
      step: "drill";
      group: number;
      rounds: DrillRound[];
      round: number;
      picks: string[];
    }
  | { step: "done" };

export type ScriptLessonAction =
  | { type: "practise"; seed: string }
  | { type: "answer"; answer: string }
  | { type: "next" }
  | { type: "again" };

const FIRST_GROUP: ScriptLessonState = { step: "meet", group: 0 };

/** Every visit starts here: TONES, or group 1's MEET in a lesson without them (nothing is saved). */
export const firstStep = (course: ScriptCourse): ScriptLessonState =>
  course.tones ? { step: "tones" } : FIRST_GROUP;

/** The right answer to a drill's round `round` (the one shown by default): a tone's number, or the letter's `answerOf`; none outside a drill. */
export function rightAnswer(
  state: ScriptLessonState,
  round = "round" in state ? state.round : 0,
): string | undefined {
  if (state.step === "toneDrill") {
    const syllable = state.rounds.at(round);

    return syllable && String(syllable.tone);
  }

  const letter = state.step === "drill" ? state.rounds.at(round)?.letter : null;

  return letter ? answerOf(letter) : undefined;
}

/** Whether the drill round `round` (the one shown by default) was picked right or wrong; null before its pick, or outside a drill. */
export function pickResult(
  state: ScriptLessonState,
  round = "round" in state ? state.round : 0,
): "right" | "wrong" | null {
  const pick = "picks" in state ? state.picks.at(round) : undefined;

  if (pick == null) {
    return null;
  }

  return pick === rightAnswer(state, round) ? "right" : "wrong";
}

/** The lesson's rules: one action moves it on, or leaves it as it was where the action doesn't apply. */
export function scriptLesson(
  course: ScriptCourse,
  state: ScriptLessonState,
  action: ScriptLessonAction,
): ScriptLessonState {
  switch (action.type) {
    case "practise":
      if (state.step === "tones") {
        return course.syllables.length > 0
          ? {
              step: "toneDrill",
              rounds: toneDrillRounds(course.syllables, action.seed),
              round: 0,
              picks: [],
            }
          : FIRST_GROUP;
      }

      return state.step === "meet"
        ? {
            step: "drill",
            group: state.group,
            rounds: drillRounds(course.groups, state.group, action.seed),
            round: 0,
            picks: [],
          }
        : state;
    case "answer":
      return (state.step === "drill" || state.step === "toneDrill") &&
        state.picks.length === state.round
        ? { ...state, picks: [...state.picks, action.answer] }
        : state;
    case "next":
      if (
        (state.step !== "drill" && state.step !== "toneDrill") ||
        state.picks.length === state.round
      ) {
        return state;
      }

      if (state.round + 1 < state.rounds.length) {
        return { ...state, round: state.round + 1 };
      }

      if (state.step === "toneDrill") {
        return FIRST_GROUP;
      }

      return state.group + 1 < course.groups.length
        ? { step: "meet", group: state.group + 1 }
        : { step: "done" };
    case "again":
      return firstStep(course);
  }
}

/** The group GROUP n OF m names (0-based): the one shown, the last at the end, none while the tones are taught (the bar says TONES). */
export function barGroup(
  state: ScriptLessonState,
  groupCount: number,
): number | null {
  if (state.step === "done") {
    return groupCount - 1;
  }

  return "group" in state ? state.group : null;
}

/** How the chart strip shows a letter of group `letterGroup` (numbered from 1): learnt, in this group, or still to come. */
export function chartMark(
  state: ScriptLessonState,
  letterGroup: number,
): "done" | "now" | "later" {
  if (state.step === "tones" || state.step === "toneDrill") {
    return "later";
  }

  if (state.step === "done" || letterGroup - 1 < state.group) {
    return "done";
  }

  return letterGroup - 1 === state.group ? "now" : "later";
}
