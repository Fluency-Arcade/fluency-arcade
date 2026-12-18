/**
 * What an answer does to a Wordbies run: a knockout, a wrong typed answer's
 * stun, or with PICK a wrong pick's heart (#977). Plain functions, the same
 * in every app; relative imports keep it loadable by `node --test`. The
 * reducer ends the run and clears the wave after it.
 */
import { WORDBIES } from "../../config/game.ts";
import type { Reason } from "../../game/types.ts";
import type { Wordbie, WordbiesState } from "./wordbies.ts";
import { knockoutPoints } from "./wordbiesHints.ts";

/** An answer entered: `given`, at `at`, aimed at Wordbie `hit` (null when it matches none). */
interface Answer {
  hit: number | null;
  given: string;
  at: number;
}

/** `wordbie` gone from the walk, held where it stood while its knockout frames play, and its round recorded. */
function cleared(
  state: WordbiesState,
  wordbie: Wordbie,
  reason: Extract<Reason, "correct" | "wrong">,
  { given, at }: Answer,
): WordbiesState {
  return {
    ...state,
    walking: state.walking.filter((w) => w !== wordbie),
    fallen: [...state.fallen, { wordbie, at, wrong: reason === "wrong" }],
    rounds: [
      ...state.rounds,
      {
        round: wordbie.round,
        reason,
        given,
        answerMs: at - wordbie.spawnAt,
        atMs: at - state.startedAt,
        stage: state.wave,
      },
    ],
  };
}

/** A wrong answer: it locks the input for the stun, shown struck. */
const stunned = (
  state: WordbiesState,
  { given, at }: Answer,
): WordbiesState => ({
  ...state,
  stunUntil: at + WORDBIES.stunMs,
  wrongGiven: given,
  wrongKey: state.wrongKey + 1,
  combo: 0,
});

/**
 * The run after `answer`: it knocks out Wordbie `hit`, or a wrong one (none
 * hit) locks the input for the stun. With PICK, `picked` is the Wordbie the
 * four are for and the only one that can be hit: a wrong pick also takes a
 * heart and clears it, as a knockout without the score (#977).
 */
export function answered(
  state: WordbiesState,
  answer: Answer,
  picked: Wordbie | null,
): WordbiesState {
  if (picked && picked.id !== answer.hit) {
    return cleared(
      {
        ...stunned(state, answer),
        hearts: state.hearts - 1,
        hurtKey: state.hurtKey + 1,
      },
      picked,
      "wrong",
      answer,
    );
  }

  const wordbie = state.walking.find((w) => w.id === answer.hit);

  if (!wordbie) {
    return stunned(state, answer);
  }

  const points = knockoutPoints(wordbie, answer.at);
  const combo =
    points === 0 ? 0 : answer.at < state.comboUntil ? state.combo + 1 : 1;

  return cleared(
    {
      ...state,
      score: state.score + points,
      combo,
      comboUntil: answer.at + WORDBIES.comboMs,
      knocked: state.knocked + 1,
    },
    wordbie,
    "correct",
    answer,
  );
}
