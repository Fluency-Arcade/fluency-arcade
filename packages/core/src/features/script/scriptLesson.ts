import { SCRIPT_LESSON } from "../../config/game.ts";
import { seededRandom, shuffle } from "../../lib/random.ts";
import type { ScriptLetter } from "../../packs/types.ts";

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
 * a letter or a sound listed twice (the drill's answers would repeat), a
 * group that isn't the one before or the next (groups run 1, 2, 3… in chart
 * order), a group with more letters than its drill has rounds, or a first
 * group with too few letters to make four answers.
 */
export function scriptProblems(letters: readonly ScriptLetter[]): string[] {
  const problems: string[] = [];
  const seenLetters = new Set<string>();
  const seenSounds = new Set<string>();
  let group = 0;

  for (const l of letters) {
    if (seenLetters.has(l.letter)) {
      problems.push(`script.json "${l.letter}": letter listed twice`);
    }

    if (seenSounds.has(l.sound)) {
      problems.push(
        `script.json "${l.letter}": sound "${l.sound}" listed twice`,
      );
    }

    if (l.group !== group && l.group !== group + 1) {
      problems.push(
        `script.json "${l.letter}": group ${String(l.group)} after group ${String(group)}`,
      );
    }

    seenLetters.add(l.letter);
    seenSounds.add(l.sound);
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

  const first = groups.at(0)?.length ?? 0;

  if (first < SCRIPT_LESSON.answers) {
    problems.push(
      `script.json: group 1 has ${String(first)} letters, at least ${String(SCRIPT_LESSON.answers)} needed`,
    );
  }

  return problems;
}

/** One drill round: the letter shown and the sounds to pick from, in the order shown. */
export interface DrillRound {
  letter: ScriptLetter;
  options: string[];
}

/**
 * Group `group`'s drill (0-based): `SCRIPT_LESSON.drillRounds` rounds, its
 * letters in shuffled passes, so each is asked at least once and none twice
 * running (but in a group of one). Each round's wrong answers are other
 * sounds from this group and the earlier ones. The same seed deals the same
 * rounds.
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
    const wrong = shuffle(
      known.filter((l) => l.sound !== letter.sound),
      random,
    ).slice(0, SCRIPT_LESSON.answers - 1);

    return {
      letter,
      options: shuffle([letter, ...wrong], random).map((l) => l.sound),
    };
  });
}

/**
 * The lesson's steps (groups 0-based): a group's MEET, its drill, and the end
 * (HANGUL DONE). In the drill `round` is the round shown and `picks` the
 * sounds picked so far, one per round; a round whose pick is in is judged,
 * and shows right or wrong until `next`.
 */
export type ScriptLessonState =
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
  | { type: "answer"; sound: string }
  | { type: "next" }
  | { type: "again" };

/** Every visit starts here: group 1's MEET (nothing is saved). */
export const FIRST_STEP: ScriptLessonState = { step: "meet", group: 0 };

/** The lesson's rules: one action moves it on, or leaves it as it was where the action doesn't apply. */
export function scriptLesson(
  groups: readonly ScriptLetter[][],
  state: ScriptLessonState,
  action: ScriptLessonAction,
): ScriptLessonState {
  switch (action.type) {
    case "practise":
      return state.step === "meet"
        ? {
            step: "drill",
            group: state.group,
            rounds: drillRounds(groups, state.group, action.seed),
            round: 0,
            picks: [],
          }
        : state;
    case "answer":
      return state.step === "drill" && state.picks.length === state.round
        ? { ...state, picks: [...state.picks, action.sound] }
        : state;
    case "next":
      if (state.step !== "drill" || state.picks.length === state.round) {
        return state;
      }

      if (state.round + 1 < state.rounds.length) {
        return { ...state, round: state.round + 1 };
      }

      return state.group + 1 < groups.length
        ? { step: "meet", group: state.group + 1 }
        : { step: "done" };
    case "again":
      return FIRST_STEP;
  }
}

/** How the chart strip shows a letter of group `letterGroup` (numbered from 1): learnt, in this group, or still to come. */
export function chartMark(
  state: ScriptLessonState,
  letterGroup: number,
): "done" | "now" | "later" {
  if (state.step === "done" || letterGroup - 1 < state.group) {
    return "done";
  }

  return letterGroup - 1 === state.group ? "now" : "later";
}
