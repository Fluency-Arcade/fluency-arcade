/**
 * TOPICS YOU KNOW? (#996), after the level check's result: a band of each
 * topic picked, a quick check of the words tapped, and the words proved,
 * which the account keeps as known. Plain functions, loadable by
 * `node --test`.
 */
import { FLASHCARDS_ID, LEVEL_CHECK, MAX_TIER } from "../../config/game.ts";
import { isRightAnswer } from "../../game/answer.ts";
import {
  topicWords,
  upToTier,
} from "../../game/minigames/shared/topicWords.ts";
import type { Difficulty, Round } from "../../game/types.ts";
import { seededRandom, shuffle } from "../../lib/random.ts";
import type { Topic } from "../../packs/topics.ts";
import type { WordItem } from "../../packs/types.ts";
import { type LevelDeck, quickRounds, tapResult } from "./levelCheck.ts";
import { bandMadeUp, dealTiles, madeUpOrder, type Tile } from "./tiles.ts";

/** The topic's words, one per text, each text kept at its lowest tier. */
function oncePerText(words: readonly WordItem[]): WordItem[] {
  const seen = new Set<string>();

  return [...words]
    .sort((a, b) => a.tier - b.tier)
    .filter((w) => !seen.has(w.target) && seen.add(w.target));
}

/**
 * A topic band's tiles, by `seed`: `dealTiles` from the topic's words in the
 * tiers `difficulty` draws, shuffled, topped up from its higher tiers (lowest
 * first) when they have fewer than `realTiles`, as the TOPIC setting tops up a game's draw,
 * and the made-up words of the `index`th topic band dealt.
 */
export function dealTopicBand(
  deck: LevelDeck,
  difficulty: Difficulty,
  topic: Topic,
  seed: string,
  index: number,
): Tile[] {
  const random = seededRandom(`${seed}:${topic}`);
  const top = MAX_TIER[difficulty];
  // The difficulty's tiers come first, as one pool; each tier topped up from after them.
  const rank = (w: WordItem) => Math.max(w.tier, top);
  const words = upToTier(
    oncePerText(topicWords(deck.pack, topic)),
    top,
    LEVEL_CHECK.realTiles,
    (w) => w.tier,
  );

  return dealTiles(
    shuffle(words, random).sort((a, b) => rank(a) - rank(b)),
    bandMadeUp(madeUpOrder(deck.madeUp, seed), index),
    random,
  );
}

/**
 * What TOPICS YOU KNOW? deals from: the level check's deck, with only the
 * made-up words its bands didn't show (`madeUpLeft`), and the difficulty its result set.
 */
export type TopicDeck = LevelDeck & { difficulty: Difficulty };

/** One topic band as checked, as `BandResult` keeps a level band. */
interface TopicResult {
  topic: Topic;
  /** The ids of the real words tapped. */
  known: string[];
  /** How many real tiles the band showed. */
  real: number;
  passed: boolean;
}

/** The steps: TOPICS YOU KNOW?, the topic bands, the topic quick check and the result. */
export type TopicCheckState =
  | { step: "pick"; picked: Topic[] }
  | {
      step: "band";
      seed: string;
      /** The topics picked, in the order picked. */
      topics: Topic[];
      /** The band shown: the first topic not yet checked. */
      topic: Topic;
      tiles: Tile[];
      tapped: string[];
      checked: TopicResult[];
    }
  | {
      step: "quick";
      checked: TopicResult[];
      /** Multiple choice rounds of words tapped in passed topic bands. */
      rounds: Round[];
      answered: number;
      /** The ids of the words answered wrong. */
      missed: string[];
    }
  | {
      step: "result";
      checked: TopicResult[];
      /** Null when no word was tapped in a passed band, so there was no quick check. */
      quick: { right: number; of: number } | null;
      /** The ids of the words the account keeps as known. */
      saved: string[];
    };

export type TopicCheckAction =
  /** A topic's tile on TOPICS YOU KNOW?, tapped on or off. */
  | { type: "pick"; topic: Topic }
  /** CHECK; `seed` deals every topic band. */
  | { type: "check"; seed: string }
  | { type: "toggle"; id: string }
  | { type: "next" }
  | { type: "answer"; option: string };

export const FIRST_TOPIC_STATE: TopicCheckState = { step: "pick", picked: [] };

const toggled = <T>(list: readonly T[], item: T): T[] =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

/** The words tapped in passed topic bands, each once. */
const provedWords = (checked: readonly TopicResult[]): string[] => [
  ...new Set(checked.filter((b) => b.passed).flatMap((b) => b.known)),
];

/** A topic band of `topics`' next unchecked topic, or what follows the last. */
function nextTopic(
  deck: TopicDeck,
  seed: string,
  topics: Topic[],
  checked: TopicResult[],
): TopicCheckState {
  const topic = topics.at(checked.length);

  if (topic) {
    return {
      step: "band",
      seed,
      topics,
      topic,
      tiles: dealTopicBand(deck, deck.difficulty, topic, seed, checked.length),
      tapped: [],
      checked,
    };
  }

  const rounds = quickRounds(deck, provedWords(checked), seed);

  return rounds.length > 0
    ? { step: "quick", checked, rounds, answered: 0, missed: [] }
    : { step: "result", checked, quick: null, saved: [] };
}

/** The end: the proved words less those missed, or none at `checkDrop` misses. */
function topicResult(
  checked: TopicResult[],
  answered: number,
  missed: readonly string[],
): TopicCheckState {
  return {
    step: "result",
    checked,
    quick: { right: answered - missed.length, of: answered },
    saved:
      missed.length >= LEVEL_CHECK.checkDrop
        ? []
        : provedWords(checked).filter((id) => !missed.includes(id)),
  };
}

/** TOPICS YOU KNOW?'s rules: picking topics, the topic bands and the topic quick check. */
export function topicCheck(
  deck: TopicDeck,
  state: TopicCheckState,
  action: TopicCheckAction,
): TopicCheckState {
  switch (action.type) {
    case "pick": {
      if (state.step !== "pick") {
        return state;
      }

      const picked = toggled(state.picked, action.topic);

      return picked.length > LEVEL_CHECK.maxTopics
        ? state
        : { ...state, picked };
    }

    case "check":
      return state.step === "pick" && state.picked.length > 0
        ? nextTopic(deck, action.seed, state.picked, [])
        : state;
    case "toggle":
      return state.step === "band"
        ? { ...state, tapped: toggled(state.tapped, action.id) }
        : state;

    case "next": {
      const topic =
        state.step === "band" && state.topics.at(state.checked.length);

      if (state.step !== "band" || !topic) {
        return state;
      }

      return nextTopic(deck, state.seed, state.topics, [
        ...state.checked,
        { topic, ...tapResult(state.tiles, state.tapped) },
      ]);
    }

    case "answer": {
      const round = state.step === "quick" && state.rounds.at(state.answered);

      if (state.step !== "quick" || !round) {
        return state;
      }

      const answered = state.answered + 1;
      const missed = isRightAnswer(deck.pack, round, action.option)
        ? state.missed
        : [...state.missed, round.itemId];

      return answered < state.rounds.length
        ? { ...state, answered, missed }
        : topicResult(state.checked, answered, missed);
    }
  }
}

/**
 * The saved words as an app sends them to word history (ADR 0008): one solo
 * duel of `flashcards`, one round per word in the target-to-base kind (each
 * was recognised from its target form), right and rated EASY with no answer
 * or time, so each gets a card as an EASY flashcard rating gives one.
 */
export const knownRecordOf = (
  id: string,
  packId: string,
  saved: readonly string[],
) => ({
  id,
  packId,
  minigameId: FLASHCARDS_ID,
  direction: "toBase" as const,
  mode: "solo" as const,
  score: saved.length,
  stageReached: 1,
  durationMs: 0,
  rounds: saved.map((itemId) => ({
    itemId,
    promptId: itemId,
    promptKind: "toBase" as const,
    outcome: "correct" as const,
    given: null,
    answerMs: null,
    stage: 1,
    atMs: 0,
    rating: "easy" as const,
  })),
});
