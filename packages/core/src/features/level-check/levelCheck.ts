/**
 * The level check's rules (#769, ADR 0032): a new account taps the words it
 * knows in bands of the pack's tiers, with made-up words mixed in, proves a
 * few, and the level found sets the difficulty. Plain functions, loadable by
 * `node --test`.
 */
import { DIFFICULTIES, LEVEL_CHECK } from "../../config/game.ts";
import { isRightAnswer } from "../../game/answer.ts";
import { choiceRound } from "../../game/minigames/multiple-choice/multipleChoiceRounds.ts";
import type { Difficulty, Round } from "../../game/types.ts";
import { seededRandom, seededShuffle, shuffle } from "../../lib/random.ts";
import { askableWords } from "../../packs/index.ts";
import type { LanguagePack, PackShell, Script } from "../../packs/types.ts";

/** A band of the check: the pack's tier of the same number (ADR 0009). */
export type Band = 1 | 2 | 3;

/**
 * The answers to WHERE ARE YOU?, in the order its tiles show, each with the
 * band its word check starts at (BRAND NEW: none, EASY at once). The level
 * check's first screen and `/level`'s skeleton both list these.
 */
export const WHERE_ANSWERS = {
  brandNew: null,
  basics: 1,
  chats: 2,
  advanced: 3,
} as const satisfies Record<string, Band | null>;

export type WhereAnswer = keyof typeof WHERE_ANSWERS;

/** The answer picked at first, so a quick CONTINUE still checks. */
export const FIRST_WHERE: WhereAnswer = "basics";

/** A script CAN YOU READ …? asks about: any but latin letters. */
export type AskedScript = Exclude<Script, "latin">;

/**
 * The script the level check asks about first, on a pack not written in
 * latin letters (#790); null on a latin-script pack, which opens on WHERE
 * ARE YOU?.
 */
export function askedScript(pack: PackShell): AskedScript | null {
  const { script } = pack.meta.target;

  return script === "latin" ? null : script;
}

/**
 * The answers to CAN YOU READ …?, in the order its tiles show, each with the
 * WHERE ARE YOU? answer it gives: YES none, so WHERE ARE YOU? is asked next;
 * NOT YET is BRAND NEW (Easy), and then opens the script lesson on a pack
 * that has one (#995).
 */
export const SCRIPT_ANSWERS = {
  yes: null,
  notYet: "brandNew",
} as const satisfies Record<string, WhereAnswer | null>;

export type ScriptAnswer = keyof typeof SCRIPT_ANSWERS;

/** The answer picked at first, as A FEW BASICS is on WHERE ARE YOU?. */
export const FIRST_SCRIPT: ScriptAnswer = "yes";

/** One band as checked: the real words tapped as known, of how many real tiles, and whether it passed. */
export interface BandResult {
  band: Band;
  /** The ids of the real words tapped. */
  known: string[];
  /** How many real tiles the band showed. */
  real: number;
  passed: boolean;
}

/** A band's score: real words tapped, less `madeUpCost` for each made-up one. */
export const bandScore = (real: number, madeUp: number): number =>
  real - LEVEL_CHECK.madeUpCost * madeUp;

const isBand = (n: number): n is Band => n === 1 || n === 2 || n === 3;

/**
 * The band to show next, or null when the check of bands is over: the next
 * band up after a pass; after a fail, the band below while none has passed;
 * each band at most once.
 */
export function nextBand(
  start: Band,
  checked: readonly BandResult[],
): Band | null {
  const last = checked.at(-1);

  if (!last) {
    return start;
  }

  const next = last.passed ? last.band + 1 : last.band - 1;
  const goesDown = !last.passed && !checked.some((b) => b.passed);

  if (
    !isBand(next) ||
    (!last.passed && !goesDown) ||
    checked.some((b) => b.band === next)
  ) {
    return null;
  }

  return next;
}

/** The level found: the highest band passed (0 if none), one lower at `checkDrop` quick check misses. */
export function checkedLevel(
  checked: readonly BandResult[],
  misses: number,
): number {
  const passed = Math.max(
    0,
    ...checked.filter((b) => b.passed).map((b) => b.band),
  );

  return misses >= LEVEL_CHECK.checkDrop ? Math.max(0, passed - 1) : passed;
}

/** The difficulty a level sets: EASY at 0, NORMAL at 1, HARD from 2. */
export function difficultyForLevel(level: number): Difficulty {
  if (level <= 0) {
    return "easy";
  }

  return level === 1 ? "normal" : "hard";
}

/** What the check deals from: the pack and its made-up words. */
export interface LevelDeck {
  pack: LanguagePack;
  madeUp: readonly string[];
}

/** One tile of a band: a word of its tier (its id) or a made-up word. */
export interface Tile {
  id: string;
  text: string;
  real: boolean;
}

/**
 * A band's tiles, by `seed`: `realTiles` of the tier's words (no two with
 * the same text) and `madeUpTiles` made-up words, shuffled together.
 */
export function dealBand(deck: LevelDeck, band: Band, seed: string): Tile[] {
  const random = seededRandom(`${seed}:${String(band)}`);
  const real: Tile[] = [];
  const words = shuffle(
    askableWords(deck.pack).filter((w) => w.tier === band),
    random,
  );

  for (const w of words) {
    if (real.length === LEVEL_CHECK.realTiles) {
      break;
    }

    if (!real.some((t) => t.text === w.target)) {
      real.push({ id: w.id, text: w.target, real: true });
    }
  }

  const madeUp = shuffle(deck.madeUp, random)
    .slice(0, LEVEL_CHECK.madeUpTiles)
    .map((text) => ({ id: `madeUp:${text}`, text, real: false }));

  return shuffle([...real, ...madeUp], random);
}

/** The check's steps: CAN YOU READ …? on a pack `askedScript` names, then WHERE ARE YOU?, the bands, the quick check and the result. */
export type LevelCheckState =
  | { step: "script" }
  | { step: "where" }
  | {
      step: "band";
      start: Band;
      /** The band shown. */
      band: Band;
      seed: string;
      tiles: Tile[];
      /** The ids of the tiles tapped as known, in the order tapped. */
      tapped: string[];
      checked: BandResult[];
    }
  | {
      step: "quick";
      checked: BandResult[];
      /** Multiple choice rounds of words tapped in the highest band passed. */
      rounds: Round[];
      answered: number;
      misses: number;
    }
  | {
      step: "result";
      checked: BandResult[];
      level: number;
      /** Null when no band passed, so there was no quick check. */
      quick: { right: number; of: number } | null;
    };

export type LevelCheckAction =
  /** CONTINUE on CAN YOU READ …? with YES. */
  | { type: "readsScript" }
  /** CONTINUE on WHERE ARE YOU?, at the band the answer starts at; `seed` deals every band. */
  | { type: "begin"; band: Band; seed: string }
  | { type: "toggle"; id: string }
  | { type: "next" }
  | { type: "answer"; option: string };

/** The check's first step: CAN YOU READ …? on a pack `askedScript` names, else WHERE ARE YOU?. */
export function firstStep(pack: PackShell): LevelCheckState {
  return askedScript(pack) ? { step: "script" } : { step: "where" };
}

/** Each step's number in STEP n OF 3; the result has none. */
const STEP_NUMBER = { where: 1, band: 2, quick: 3, result: null } as const;

/** How many numbered steps the check has: one more when the script is asked. */
export const stepCount = (scriptAsked: boolean): number =>
  STEP_NUMBER.quick + (scriptAsked ? 1 : 0);

/** A step's number in STEP n OF `stepCount`, null for the result; the script step is 1 and moves the rest one on. */
export function stepNumber(
  step: LevelCheckState["step"],
  scriptAsked: boolean,
): number | null {
  if (step === "script") {
    return 1;
  }

  const number = STEP_NUMBER[step];

  return number === null || !scriptAsked ? number : number + 1;
}

/**
 * The quick check's rounds: up to `checkWords` of the real words tapped in
 * the highest band passed, each asked as Multiple choice asks a word towards
 * the base language, its wrong meanings from the nearest tiers.
 */
function quickRounds(deck: LevelDeck, best: BandResult, seed: string): Round[] {
  return seededShuffle(best.known, `${seed}:check`)
    .slice(0, LEVEL_CHECK.checkWords)
    .flatMap((id) => {
      const word = deck.pack.words.find((w) => w.id === id);

      return word
        ? [
            choiceRound(
              deck.pack,
              word,
              "toBase",
              seededRandom(`${seed}:${id}`),
              () => true,
            ),
          ]
        : [];
    });
}

/** The band just checked, from the tiles tapped. */
function bandResult(state: Extract<LevelCheckState, { step: "band" }>) {
  const tapped = state.tiles.filter((t) => state.tapped.includes(t.id));
  const known = tapped.filter((t) => t.real).map((t) => t.id);

  return {
    band: state.band,
    known,
    real: state.tiles.filter((t) => t.real).length,
    passed:
      bandScore(known.length, tapped.length - known.length) >=
      LEVEL_CHECK.passScore,
  };
}

/** After the bands: the quick check, or the result when no band passed. */
function afterBands(
  deck: LevelDeck,
  checked: BandResult[],
  seed: string,
): LevelCheckState {
  const best = checked
    .filter((b) => b.passed)
    .sort((a, b) => b.band - a.band)
    .at(0);

  if (!best) {
    return { step: "result", checked, level: 0, quick: null };
  }

  return {
    step: "quick",
    checked,
    rounds: quickRounds(deck, best, seed),
    answered: 0,
    misses: 0,
  };
}

/** The level check's rules: tapping tiles, moving between bands, and the quick check's answers. */
export function levelCheck(
  deck: LevelDeck,
  state: LevelCheckState,
  action: LevelCheckAction,
): LevelCheckState {
  switch (action.type) {
    case "readsScript":
      return state.step === "script" ? { step: "where" } : state;
    case "begin":
      return {
        step: "band",
        start: action.band,
        band: action.band,
        seed: action.seed,
        tiles: dealBand(deck, action.band, action.seed),
        tapped: [],
        checked: [],
      };
    case "toggle":
      if (state.step !== "band") {
        return state;
      }

      return {
        ...state,
        tapped: state.tapped.includes(action.id)
          ? state.tapped.filter((id) => id !== action.id)
          : [...state.tapped, action.id],
      };

    case "next": {
      if (state.step !== "band") {
        return state;
      }

      const checked = [...state.checked, bandResult(state)];
      const band = nextBand(state.start, checked);

      return band
        ? {
            ...state,
            band,
            tiles: dealBand(deck, band, state.seed),
            tapped: [],
            checked,
          }
        : afterBands(deck, checked, state.seed);
    }

    case "answer": {
      const round = state.step === "quick" && state.rounds.at(state.answered);

      if (state.step !== "quick" || !round) {
        return state;
      }

      const answered = state.answered + 1;
      const misses =
        state.misses + (isRightAnswer(deck.pack, round, action.option) ? 0 : 1);

      return answered < state.rounds.length
        ? { ...state, answered, misses }
        : {
            step: "result",
            checked: state.checked,
            level: checkedLevel(state.checked, misses),
            quick: { right: answered - misses, of: answered },
          };
    }
  }
}

/** A game over's offer to move the difficulty: up after a game that was too easy, down after a tough one. */
export interface LevelNudge {
  move: "up" | "down";
  to: Difficulty;
}

/**
 * The nudge a solo game over shows in the games after a check: with at
 * least `nudgeMinRounds` rounds, up at `nudgeUpShare` right or more, down at
 * `nudgeDownShare` or less, never past EASY or HARD; null otherwise.
 */
export function levelNudge(
  rounds: number,
  right: number,
  difficulty: Difficulty,
): LevelNudge | null {
  const at = DIFFICULTIES.indexOf(difficulty);

  if (rounds < LEVEL_CHECK.nudgeMinRounds) {
    return null;
  }

  const share = right / rounds;
  const up = share >= LEVEL_CHECK.nudgeUpShare && DIFFICULTIES.at(at + 1);
  const down =
    share <= LEVEL_CHECK.nudgeDownShare && at > 0 && DIFFICULTIES.at(at - 1);

  if (up) {
    return { move: "up", to: up };
  }

  return down ? { move: "down", to: down } : null;
}
