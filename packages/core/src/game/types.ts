import type {
  ANSWER_BY,
  ANSWER_IN,
  FuseId,
  WORDS_FROM,
} from "../config/game.ts";
import type { Topic } from "../packs/topics.ts";
import type {
  Item,
  LanguageInfo,
  LanguagePack,
  TextDirection,
} from "../packs/types.ts";
import type { RoundMinigameId } from "./minigames/shared/ids.ts";
import type { RaceText } from "./minigames/typing-race/raceText.ts";

/** A piece of text plus the language attributes it must be rendered with. */
export interface LangText {
  text: string;
  lang: string;
  dir: TextDirection;
  wordBreak?: LanguageInfo["wordBreak"];
  /** A target-language word's reading, shown in small text under it; none for most words (`WordItem.reading`). */
  reading?: string;
}

export function langText(info: LanguageInfo, text: string): LangText {
  return { text, lang: info.code, dir: info.dir, wordBreak: info.wordBreak };
}

/** An item's main target-language form as shown, with its reading if it is a word that has one. */
export function targetText(info: LanguageInfo, item: Item): LangText {
  const t = langText(info, item.target);

  return item.kind === "word" && item.reading
    ? { ...t, reading: item.reading }
    : t;
}

/** An item's main meaning in the base language: a word's or a phrase's first meaning, a grammar item's only one. */
export const mainMeaning = (item: Item): string =>
  item.kind === "grammar" ? item.base : item.base[0];

/** The language a round is answered in: its attributes, its name, and its script and keyboard names (for the keyboard tip). */
export type AnswerLang = Pick<
  LanguageInfo,
  "code" | "dir" | "wordBreak" | "name" | "script" | "keyboards"
>;

export function answerLang({
  code,
  dir,
  wordBreak,
  name,
  script,
  keyboards,
}: LanguageInfo): AnswerLang {
  return { code, dir, wordBreak, name, script, keyboards };
}

/**
 * One prompt, produced by a minigame. Everything the shared board, hearts,
 * scoring and effects need is here, so they never know which minigame runs.
 */
export interface Round {
  /** The item this round tests; word history is kept per item id. */
  itemId: string;
  /** The prompt asked: the word's id in Word Strike, the gap's id in Gap Guard. */
  promptId: string;
  /** The item's tier, 1 to 3; a right answer is worth points times this (ADR 0009). */
  tier: number;
  promptKind: PromptKind;
  prompt: LangText;
  /** For gap prompts: text before and after the blank. */
  gap?: { before: string; after: string };
  /** Translation line under the prompt. */
  translation?: LangText;
  /** Accepted answers (strict match via the pack's matching settings). */
  accepted: string[];
  /** Correct answer as shown after a miss. */
  reveal: LangText;
  /** Language the player answers in (sets `lang` on the input); Sentence building's tiles also break lines by it. */
  answerLang: AnswerLang;
  /** For choice minigames; Sentence building's tiles. */
  options?: string[];
  /** Multiple choice: each target-language option's reading, by its text; options without one are left out. */
  readings?: Partial<Record<string, string>>;
  /** Sentence building: the punctuation that opens and ends the sentence, fixed around the tiles. Part of the prompt. */
  edges?: { start: string; end: string };
  /** Sentence building: the tiles join without spaces (the gap's sentence lists its `tiles`). */
  joined?: true;
  /** The daily challenge: the kind of item asked, labelled PHRASE or WORD over the prompt. */
  itemKind?: "phrase" | "word";
  /** Listening: the prompt is spoken, never written, until the round is over, and the fuse waits until it has been said once. */
  spoken?: boolean;
  /** What the voice says when it isn't the prompt as shown: a sum's operators in the pack's words, shown as + and − (#964). */
  said?: LangText;
  /** Numbers, for a pack with number spelling (#878): the spoken prompt is also shown, written out in words, from the start of the round. */
  written?: true;
  /** The fuse this round plays at, where it isn't its duel's at NORMAL: Dance-off's rounds play at their answer's, scaled by the difficulty (#858). */
  fuse?: RoundFuse;
  /** Numbers: what the prompt says, a time, a date, a sum, a price or a count, which sets the answer boxes. Its `reveal` is the answer as the boxes show it: 03:45, 14/12, 12, 3000 or 3. */
  number?: NumberKind;
  /**
   * Matching pairs: the board this round is dealt on. The round itself asks
   * the board's lead pair; the player may pair any of its tiles. A board is
   * one stage with one fuse for all its pairs.
   */
  board?: MatchBoard;
  /**
   * Story mode: every item the line uses, when its round counts against each
   * of them in word history (Easy and Hard). Unset for a round that counts
   * against `itemId` alone.
   */
  lineItems?: string[];
  /**
   * What a typed answer leaves out before it is matched: `spacing`, spaces
   * and full stops (story mode's Hard); `unheard`, those and the punctuation
   * you can't hear too (Listening).
   */
  ignores?: "spacing" | "unheard";
}

/** One pair on a Matching pairs board: a word tile (dark) and its meaning tile (light). */
export interface MatchPair {
  itemId: string;
  tier: number;
  word: LangText;
  meaning: LangText;
}

/** A Matching pairs board: its pairs, the grid order of its tiles, and the pairs already locked in. */
export interface MatchBoard {
  /** Tells boards apart: the board's one fuse runs from when it is dealt, whatever the pairs on it do. */
  id: string;
  pairs: MatchPair[];
  tiles: { itemId: string; side: "word" | "meaning" }[];
  /** Item ids of the pairs that have left the board. */
  locked: string[];
}

export type Direction = "toTarget" | "toBase";

/** What a Numbers prompt says: a time (HH:MM), a date (DD/MM), a sum, a price or a count (digits in one open box). */
export type NumberKind = "time" | "date" | "sum" | "price" | "count";

/** Matching pairs' prompt kinds, so the Wordbook can tell it from Word Strike; it asks matchToTarget, and only older duels have matchToBase. */
type MatchKind = "matchToTarget" | "matchToBase";

/** How a prompt asks about its item: translate either way, fill a gap, pair it on a board, or type it as shown (Typing race). */
export type PromptKind = Direction | "gap" | MatchKind | "typing";

/** Which tiers a duel draws from: Easy tier 1, Normal tiers 1–2, Hard every tier (ADR 0009). */
export type Difficulty = "easy" | "normal" | "hard";

/** A round's own fuse: which one in the tables, at which difficulty's time. */
interface RoundFuse {
  of: FuseId;
  difficulty: Difficulty;
}

export interface MinigameOptions {
  direction: Direction;
  difficulty: Difficulty;
  /** Listening's WORDS or SENTENCES switch, as Typing race's; WORDS when left out. */
  text?: RaceText;
  /** ANSWER BY: typed (when left out), picked from four or built from tiles (#839). */
  answerBy?: AnswerBy;
  /** Dance-off's ANSWER IN for words: the target language (when left out) or the base (#839). */
  answerIn?: AnswerIn;
  /** A signed-in player's WORDS FROM and Wordbook, for a game that draws a word mix (#771); left out, it draws the difficulty's tier list. */
  mix?: WordMixChoice;
  /** The word games' TOPIC (#593): only its words are drawn; left out, ALL. */
  topic?: Topic;
  /** Avalanche run's and Dance-off's grammar point under SENTENCES (#1005), a grammar item's id: only the gap sentences testing it are dealt, over `topic`; left out, ALL. */
  grammar?: string;
}

/** How an arcade game is answered: TYPE, PICK or BUILD. */
export type AnswerBy = (typeof ANSWER_BY)[number];

/** The language Dance-off's words are answered in. */
export type AnswerIn = (typeof ANSWER_IN)[number];

/** One step of WORDS FROM: the Wordbook's share of a word mix, in percent. */
export type WordsFrom = (typeof WORDS_FROM)[number];

/** What a word mix is drawn from: WORDS FROM and the account's Wordbook item ids, lowest recall chance first (`recallOrder`). */
export interface WordMixChoice {
  book: readonly string[];
  wordsFrom: WordsFrom;
  /** Wordbook words only from the difficulty's tiers, as Wordbies takes them (#785); any tier when left out. */
  capBookTier?: boolean;
}

/**
 * "idle" is the ready screen with START; "countdown" runs 3, 2, 1, GO.
 * "resolving" holds an outcome on screen, including the last miss before game over.
 */
export type Phase = "idle" | "countdown" | "playing" | "resolving" | "gameOver";

/**
 * BACK during a game or at game over (#1175): every game's reducer takes it
 * back to its ready screen, with no round played, to change its settings.
 */
export interface ReadyAction {
  type: "ready";
}

export type Side = "you" | "rival";
export type Reason = "correct" | "wrong" | "timeout";

export interface Outcome {
  /** Whose heart broke. */
  loser: Side;
  reason: Reason;
  /** Points gained by this outcome (0 on a loss), excluding stage bonus. */
  points: number;
  stageCleared: boolean;
  /** A right answer to an item the account last missed (a comeback). */
  comeback: boolean;
  gameOver: boolean;
  /** What the player picked/typed, for choice highlighting. */
  given?: string;
}

/** One round played this duel, kept for the round log and the review list. */
export interface PlayedRound {
  round: Round;
  reason: Reason;
  /** What the player typed or picked; absent on a timeout. */
  given?: string;
  /** Time from the prompt showing to the answer; null on a timeout. */
  answerMs: number | null;
  /** When the round resolved, in ms since the duel's first prompt showed. */
  atMs: number;
  stage: number;
}

/** A round the player lost, shown in the review list at game over. */
export type Miss = PlayedRound & { reason: Exclude<Reason, "correct"> };

/** A duel's draw order of rounds. */
export interface RoundDraw {
  /** Deals the next round. */
  next: () => Round;
  /** Works these items (ids, most at risk first: the account's due items) in early from now on; see `drawOrder`. */
  workIn: (dueItemIds: readonly string[]) => void;
  /** Told how a round resolved before the next one is dealt (Matching pairs locks right pairs in). */
  settle?: (round: Round, reason: Reason) => void;
}

/**
 * A round minigame's rules: how it deals its rounds. The rest of a minigame
 * (its card, controls and how-to) belongs to the app that draws it.
 */
export interface RoundRules {
  id: RoundMinigameId;
  /** Deterministic sample shown on the idle screen. */
  sampleRound: (pack: LanguagePack, opts: MinigameOptions) => Round;
  /**
   * Starts a duel's draw order. No prompt comes back until the whole pool has
   * been dealt; an account's due items are worked in early (ADR 0027).
   */
  startDraw: (pack: LanguagePack, opts: MinigameOptions) => RoundDraw;
  /** The round for the item the player chose, when the minigame lets them choose (Matching pairs). */
  pickRound?: (round: Round, itemId: string) => Round;
  /**
   * Starts a practice duel's draw order: only these items, any tier,
   * shuffled with no repeat until all are dealt. Missing for a minigame
   * practice doesn't offer (Listening, for now).
   */
  startPracticeDraw?: (
    pack: LanguagePack,
    opts: MinigameOptions,
    itemIds: readonly string[],
  ) => RoundDraw;
}
