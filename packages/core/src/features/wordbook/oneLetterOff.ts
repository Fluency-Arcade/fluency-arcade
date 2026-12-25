/**
 * FOCUS TODAY's ONE LETTER OFF (#1296): the words the player keeps typing
 * a single letter wrong, worked out from the last days of the round log on
 * read; nothing is stored. One rule for every pack: Unicode's own
 * decomposition does the splitting, so Hangul jamo, kana voicing marks and
 * accents need no code of their own.
 */
import { STORY_GAME_IDS, STUDY, WORDBOOK } from "../../config/game.ts";
import { graphemes } from "../../lib/graphemes.ts";
import { acceptedKeys, givenKey, normalizeAnswer } from "../../lib/matching.ts";
import { askablePhrases, askableWords } from "../../packs/index.ts";
import type { LanguagePack, PhraseItem, WordItem } from "../../packs/types.ts";
import { focusRounds } from "./focusRounds.ts";
import { acceptedOn, answerMap, type MixRow } from "./mixedUp.ts";
import type { WayRow } from "./weakWay.ts";

/** What isn't a letter: spaces, punctuation and symbols. */
const NOT_LETTERS = /[\p{P}\p{S}\s]/gu;

/**
 * A text's smallest letters, as Unicode decomposes them (NFD): a Hangul
 * syllable is its two or three jamo, a voiced kana the kana and its mark,
 * an accented letter the letter and its accent. Spaces and punctuation
 * aren't letters.
 */
export const decomposed = (text: string): string[] =>
  Array.from(text.normalize("NFD").replace(NOT_LETTERS, ""));

/**
 * The one change that turns the right letters into what was typed, and
 * where in the right letters: `swapped` and `missing` at that letter,
 * `turned` at the first of the two neighbours, `extra` at the letter it
 * was added before (the right letters' length when added at the end).
 */
export type Change = {
  kind: "swapped" | "missing" | "extra" | "turned";
  at: number;
};

/** Whether `a` from `from` on is `b` from `at` on. */
const sameFrom = (
  a: readonly string[],
  from: number,
  b: readonly string[],
  at: number,
) =>
  a.length - from === b.length - at &&
  a.slice(from).every((letter, i) => letter === b[at + i]);

/**
 * The one change between the right letters and the typed ones: one letter
 * swapped for another, one missing, one extra, or two neighbours the wrong
 * way round. Null when they are the same or further apart. A doubled
 * letter typed once is missing its second.
 */
export function oneChange(
  right: readonly string[],
  typed: readonly string[],
): Change | null {
  const first = right.findIndex((letter, i) => letter !== typed[i]);
  const at = first === -1 ? right.length : first;

  switch (typed.length - right.length) {
    case 0:
      return first === -1
        ? null
        : sameFrom(right, at + 1, typed, at + 1)
          ? { kind: "swapped", at }
          : right[at] === typed[at + 1] &&
              right[at + 1] === typed[at] &&
              sameFrom(right, at + 2, typed, at + 2)
            ? { kind: "turned", at }
            : null;
    case -1:
      return sameFrom(right, at + 1, typed, at)
        ? { kind: "missing", at }
        : null;
    case 1:
      return sameFrom(right, at, typed, at + 1) ? { kind: "extra", at } : null;
    default:
      return null;
  }
}

/** How many of the right letters were typed: all but one swapped or left out. */
const lettersShared = (right: readonly string[], { kind }: Change) =>
  right.length - (kind === "swapped" || kind === "missing" ? 1 : 0);

/** A round with the answer given and how its game was answered, which a slip is read from. */
export type SlipRow = MixRow & Pick<WayRow, "answerBy">;

/** The part of a right spelling to mark, whole written letters, as `String.slice` takes it: from a place in the text, up to but not another. */
type LetterRange = { from: number; to: number };

/**
 * A slip: the accepted form the answer was one letter off, what was typed,
 * and the written letters of the form the change falls in (`form.slice(mark.from, mark.to)`).
 */
export type Slip = { form: string; given: string; mark: LetterRange };

/** What a slip is read against, built once a pack: its askable words and phrases, and the answers its words accept in the target language. */
type Tables = {
  items: Map<string, WordItem | PhraseItem>;
  taken: Map<string, string[]>;
};

const tablesOf = new WeakMap<LanguagePack, Tables>();

function tables(pack: LanguagePack): Tables {
  const known = tablesOf.get(pack);

  if (known) {
    return known;
  }

  const built = {
    items: new Map(
      [...askableWords(pack), ...askablePhrases(pack)].map((i) => [i.id, i]),
    ),
    taken: answerMap(pack).target,
  };

  tablesOf.set(pack, built);

  return built;
}

/** Whether a round's answer was typed: its duel's ANSWER BY, or a story game on Hard, whose line is typed. */
const wasTyped = (row: SlipRow) =>
  row.answerBy === "type" || row.minigameId === STORY_GAME_IDS.hard;

/** Where `part` sits in `all`: at its end (past a leading article), else the first place; -1 when nowhere. */
function placeOf(all: readonly string[], part: readonly string[]): number {
  const end = all.length - part.length;
  const starts = [
    end,
    ...Array.from({ length: Math.max(end, 0) }, (_, i) => i),
  ];

  return (
    starts.find((i) => i >= 0 && part.every((l, j) => all[i + j] === l)) ?? -1
  );
}

/** The right letters a change is marked on: the letter before an extra one (the first when it was added at the start), both of two turned round. */
const markedLetters = ({ kind, at }: Change): [number, number] =>
  kind === "extra"
    ? [Math.max(at - 1, 0), Math.max(at - 1, 0)]
    : [at, kind === "turned" ? at + 1 : at];

/**
 * The written letters of `form` a change in its matched letters (`right`)
 * falls in. Each written letter is matched on its own, which the pack's
 * matching leaves alone but for what it ignores in every letter (case, an
 * accent, a folded spelling), so the matched letters are found again in
 * the form, past an article or before a clarifier. Null when they aren't.
 */
function markOf(
  pack: LanguagePack,
  form: string,
  right: readonly string[],
  change: Change,
): LetterRange | null {
  const letters = graphemes(form);
  const written = letters.flatMap((letter, i) =>
    decomposed(
      normalizeAnswer(letter, pack.matching, pack.meta.target.code, {
        keepWordClassMarkers: true,
      }),
    ).map((matched) => ({ matched, i })),
  );
  /** Where written letter `i` starts in the text. */
  const startOf = (i: number) => letters.slice(0, i).join("").length;
  const place = placeOf(
    written.map((w) => w.matched),
    right,
  );
  const [first, last] = markedLetters(change);
  const from = written.at(place + first)?.i;
  const to = written.at(place + last)?.i;

  return place === -1 || from === undefined || to === undefined
    ? null
    : { from: startOf(from), to: startOf(to + 1) };
}

/**
 * A round's slip: a wrong answer (not too slow) typed to the target
 * language for an askable word or phrase, exactly one letter off one of
 * its accepted target forms of `WORDBOOK.slipLetters` letters or more, as
 * the game matches answers (the pack's matching settings, so nothing it
 * ignores is a slip, nor is a form typed with all its letters, a space for
 * its apostrophe). An answer another word accepts is a mix-up, MIXED
 * UP's. Of several forms one letter off, the one sharing the most letters
 * with what was typed wins (a kana answer is marked on the reading, not on
 * the kanji), then the main target, then pack order. Null for any other
 * round.
 */
export function slipOf(pack: LanguagePack, row: SlipRow): Slip | null {
  const { items, taken } = tables(pack);
  const item = items.get(row.itemId);

  if (
    !item ||
    row.promptKind !== "toTarget" ||
    row.outcome !== "wrong" ||
    row.given === null ||
    !wasTyped(row)
  ) {
    return null;
  }

  const lang = pack.meta.target.code;
  const given = givenKey(row.given, pack.matching, lang);

  if (given === null || taken.has(given)) {
    return null;
  }

  const typed = decomposed(given);
  const forms =
    item.kind === "word" ? acceptedOn(pack, item, "target") : [item.target];

  let best: { slip: Slip; shared: number } | null = null;

  for (const form of forms) {
    const rights = acceptedKeys([form], pack.matching, lang).map(decomposed);

    // Every letter of the form typed, only a space or punctuation off: no slip in it.
    if (rights.some((right) => sameFrom(right, 0, typed, 0))) {
      continue;
    }

    for (const right of rights) {
      const change =
        right.length >= WORDBOOK.slipLetters ? oneChange(right, typed) : null;
      const mark = change && markOf(pack, form, right, change);
      const shared = change ? lettersShared(right, change) : 0;

      if (mark && shared > (best?.shared ?? 0)) {
        best = { slip: { form, given: row.given.trim(), mark }, shared };
      }
    }
  }

  return best?.slip ?? null;
}

/** A slip word: its slips in the last days, and the latest of them. */
export type SlipWord = Slip & { itemId: string; slips: number };

/** ONE LETTER OFF's row: how many slip words there are, their slips in all, and the worst of them. */
export type OneLetterOff = { words: number; slips: number; worst: SlipWord };

type Tally = SlipWord & { latest: number };

/**
 * Every slip word: an askable word or phrase with at least one slip
 * (`slipOf`) in the last `WORDBOOK.weakWayDays` days and no right typed
 * answer to the target language since its latest, so a word typed right
 * drops off on its own. Each with its slips counted and its latest shown.
 * Most slips first, then the latest slip, then item id.
 */
export function slipWords(
  pack: LanguagePack,
  rows: readonly SlipRow[],
  now: Date,
): SlipWord[] {
  const tallies = new Map<string, Tally>();
  const rightAt = new Map<string, number>();

  for (const row of focusRounds(rows, now)) {
    const { itemId } = row;
    const at = row.at.getTime();
    const slip = slipOf(pack, row);

    if (slip) {
      const tally = tallies.get(itemId);
      const latest =
        tally && tally.latest > at ? tally : { ...slip, latest: at };

      tallies.set(itemId, {
        ...latest,
        itemId,
        slips: (tally?.slips ?? 0) + 1,
      });
    } else if (
      row.outcome === "correct" &&
      row.promptKind === "toTarget" &&
      wasTyped(row)
    ) {
      rightAt.set(itemId, Math.max(rightAt.get(itemId) ?? 0, at));
    }
  }

  return [...tallies.values()]
    .filter((t) => (rightAt.get(t.itemId) ?? 0) <= t.latest)
    .sort(
      (a, b) =>
        b.slips - a.slips ||
        b.latest - a.latest ||
        (a.itemId < b.itemId ? -1 : a.itemId > b.itemId ? 1 : 0),
    )
    .map(({ itemId, slips, form, given, mark }) => ({
      itemId,
      slips,
      form,
      given,
      mark,
    }));
}

/** ONE LETTER OFF's row (`OneLetterOff`); null with no slip word. */
export function oneLetterOff(
  pack: LanguagePack,
  rows: readonly SlipRow[],
  now: Date,
): OneLetterOff | null {
  const words = slipWords(pack, rows, now);
  const worst = words.at(0);

  return worst
    ? {
        words: words.length,
        slips: words.reduce((n, w) => n + w.slips, 0),
        worst,
      }
    : null;
}

/** ONE LETTER OFF's deck: the slip words, worst first, at most a linked deck's `STUDY.missedMax`. */
export const slipIds = (
  pack: LanguagePack,
  rows: readonly SlipRow[],
  now: Date,
): string[] =>
  slipWords(pack, rows, now)
    .slice(0, STUDY.missedMax)
    .map((w) => w.itemId);
