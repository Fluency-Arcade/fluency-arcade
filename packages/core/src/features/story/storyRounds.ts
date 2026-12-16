/**
 * Story mode's rounds (#594): each YOU line of a scene as a round of the
 * matching game. Easy is a Sentence building round of the line's words,
 * Medium a Gap Guard round with one of its items left out, Hard the whole
 * line typed (Word Strike's to-target kind). Plain functions, so they can be
 * tested with `node --test`.
 */
import { type STORY_DIFFICULTIES, STORY_OPTIONS } from "../../config/game.ts";
import { buildGapRound } from "../../game/minigames/gap-guard/gapGuardRounds.ts";
import { buildSentenceRound } from "../../game/minigames/sentence-building/sentenceBuildingRounds.ts";
import {
  answerLang,
  langText,
  type Round,
  type RoundDraw,
} from "../../game/types.ts";
import { shuffle } from "../../lib/random.ts";
import { findItem, itemTier } from "../../packs/index.ts";
import {
  GAP_MARKER,
  type GapPrompt,
  type LanguagePack,
  type Scene,
  type SceneLine,
} from "../../packs/types.ts";
import { formIn, saidOnce, youLines } from "./scenes.ts";

export type StoryDifficulty = (typeof STORY_DIFFICULTIES)[number];

/** A tagged item of a line, with the form the line says it in. */
type LineWord = { id: string; form: string };

const lineWords = (pack: LanguagePack, line: SceneLine): LineWord[] =>
  line.items.flatMap((tag) => {
    const item = findItem(pack, tag.id);

    return item ? [{ id: tag.id, form: formIn(tag, item) }] : [];
  });

/**
 * The line as a gap sentence with `word` left out, the shape Sentence
 * building and Gap Guard deal: its prompt id names the scene's line (its
 * number in the scene, from 1), its other orders are the line's listed
 * answers, and its tiles the line's hand-split ones where it lists them.
 */
function lineGap(
  scene: Scene,
  line: SceneLine,
  word: LineWord,
  options: string[],
): GapPrompt {
  return {
    id: `${scene.id}.${scene.lines.indexOf(line) + 1}`,
    kind: "gap",
    tests: word.id,
    sentence: line.target.replace(word.form, GAP_MARKER),
    translation: line.base,
    answer: word.form,
    options,
    ...(line.accepted && { orders: line.accepted }),
    ...(line.tiles && { tiles: line.tiles }),
  };
}

/** `form` with its first letter capital or not, as `like`'s is. */
const casedAs = (like: string, form: string): string => {
  const capital = like.charAt(0) !== like.charAt(0).toLowerCase();
  const first = form.charAt(0);

  return (capital ? first.toUpperCase() : first.toLowerCase()) + form.slice(1);
};

/**
 * Medium's options: the gap's word and others the scene says, shuffled. All
 * start in the gap word's case, so a capital doesn't give the answer away.
 */
function gapOptions(
  pack: LanguagePack,
  scene: Scene,
  word: LineWord,
): string[] {
  const others = [
    ...new Set(
      scene.lines.flatMap((l) =>
        lineWords(pack, l).map((w) => casedAs(word.form, w.form)),
      ),
    ),
  ].filter((form) => form !== word.form);

  return shuffle([word.form, ...shuffle(others).slice(0, STORY_OPTIONS - 1)]);
}

/** The highest tier of the line's items: a right line is worth its hardest word (ADR 0009). */
const lineTier = (pack: LanguagePack, words: readonly LineWord[]): number =>
  Math.max(1, ...words.map((w) => itemTier(pack, w.id)));

/**
 * The scene's YOU line `index` (counted among the YOU lines, from 0) as a
 * round at this difficulty. Easy's tiles and Medium's gap and options are
 * shuffled, so each play differs.
 */
export function storyRound(
  pack: LanguagePack,
  scene: Scene,
  index: number,
  difficulty: StoryDifficulty,
): Round {
  const line = youLines(scene)[index];
  const words = lineWords(pack, line);
  const [first] = words;
  const items = words.map((w) => w.id);

  switch (difficulty) {
    case "easy":
      return {
        ...buildSentenceRound(pack, lineGap(scene, line, first, []), true),
        tier: lineTier(pack, words),
        lineItems: items,
      };

    case "medium": {
      // A word the line says twice would still show in the gap's line.
      const [word] = shuffle(words.filter((w) => saidOnce(line, w.form)));

      return buildGapRound(
        pack,
        lineGap(scene, line, word, []),
        gapOptions(pack, scene, word),
      );
    }

    case "hard": {
      const { target, base } = pack.meta;

      return {
        itemId: first.id,
        promptId: lineGap(scene, line, first, []).id,
        promptKind: "toTarget",
        tier: lineTier(pack, words),
        prompt: langText(base, line.base),
        accepted: [line.target, ...(line.accepted ?? [])],
        reveal: langText(target, line.target),
        answerLang: answerLang(target),
        lineItems: items,
        ignores: "spacing",
      };
    }

    default: {
      const unhandled: never = difficulty;

      throw new Error(`Unknown story difficulty ${String(unhandled)}`);
    }
  }
}

/** A story game's draw: the scene's YOU lines in order, one round each. */
export function startStoryDraw(
  pack: LanguagePack,
  scene: Scene,
  difficulty: StoryDifficulty,
): RoundDraw {
  let next = 0;

  return {
    next: () => storyRound(pack, scene, next++, difficulty),
    // A story game plays its lines in order: nothing is worked in early.
    workIn: () => {},
  };
}
