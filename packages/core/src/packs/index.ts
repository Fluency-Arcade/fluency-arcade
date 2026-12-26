import type { SpellNumber } from "../game/minigames/numbers/spelling.ts";
import deEnFeedback from "./de-en/feedback.json" with { type: "json" };
import deEnMatching from "./de-en/matching.json" with { type: "json" };
import deEnMeta from "./de-en/meta.json" with { type: "json" };
import { spellNumber as spellGerman } from "./de-en/numberWords.ts";
import { ENGLISH_COURSES } from "./englishCourses.ts";
import esEnFeedback from "./es-en/feedback.json" with { type: "json" };
import esEnMatching from "./es-en/matching.json" with { type: "json" };
import esEnMeta from "./es-en/meta.json" with { type: "json" };
import { spellNumber as spellSpanish } from "./es-en/numberWords.ts";
import frEnFeedback from "./fr-en/feedback.json" with { type: "json" };
import frEnMatching from "./fr-en/matching.json" with { type: "json" };
import frEnMeta from "./fr-en/meta.json" with { type: "json" };
import { spellNumber as spellFrench } from "./fr-en/numberWords.ts";
import jaEnFeedback from "./ja-en/feedback.json" with { type: "json" };
import jaEnMatching from "./ja-en/matching.json" with { type: "json" };
import jaEnMeta from "./ja-en/meta.json" with { type: "json" };
import { spellNumber as spellJapanese } from "./ja-en/numberWords.ts";
import koEnFeedback from "./ko-en/feedback.json" with { type: "json" };
import koEnMatching from "./ko-en/matching.json" with { type: "json" };
import koEnMeta from "./ko-en/meta.json" with { type: "json" };
import { spellNumber as spellKorean } from "./ko-en/numberWords.ts";
import plEnFeedback from "./pl-en/feedback.json" with { type: "json" };
import plEnMatching from "./pl-en/matching.json" with { type: "json" };
import plEnMeta from "./pl-en/meta.json" with { type: "json" };
import { spellNumber as spellPolish } from "./pl-en/numberWords.ts";
import type {
  GapPrompt,
  Item,
  LanguagePack,
  MatchingSettings,
  PackContent,
  PackMeta,
  PackShell,
  PhraseItem,
  Scene,
  ScriptLetter,
  ScriptTones,
  WordItem,
  WordNote,
} from "./types.ts";
import zhEnFeedback from "./zh-en/feedback.json" with { type: "json" };
import zhEnMatching from "./zh-en/matching.json" with { type: "json" };
import zhEnMeta from "./zh-en/meta.json" with { type: "json" };
import { spellNumber as spellChinese } from "./zh-en/numberWords.ts";

/**
 * Pack registry: game code reads pack content only through here. To add a
 * language: create a folder with the same seven JSON files and `content.ts`,
 * and add one entry here. A course that teaches English is the shared course
 * (`en/`) and a translation layer (`en-<base>/`), joined in its loaders
 * (`./course.ts`, #402), so it gives the same shapes. Nothing else in the game needs to change. The JSON is cast, not
 * parsed: `pnpm check:packs` validates it against `./schema.ts` instead, so
 * zod stays out of the browser.
 *
 * Each entry has the pack's shell (small, always bundled) and a loader for its
 * words, gaps, grammar points and phrases (the bulk: `<id>/content.ts`, a separate chunk fetched only
 * for a pack in use; one plain `import()`, which every bundler takes).
 */
export type PackEntry = {
  shell: PackShell;
  loadContent: () => Promise<PackContent>;
  /** The pack's word notes (`<id>/notes.json`), said by Stik and shown on a flashcard and in a word lesson; a pack without any has none. */
  loadNotes?: () => Promise<WordNote[]>;
  /** Story mode's scenes (`<id>/scenes.json`, #594); a pack without any has none. */
  loadScenes?: () => Promise<Scene[]>;
  /** The level check's made-up words (`<id>/madeUp.json`, #769); a pack without any has no level check. */
  loadMadeUp?: () => Promise<string[]>;
  /** The script lesson's letters (`<id>/script.json`, #995); a pack without them has no script lesson. */
  loadScriptLetters?: () => Promise<ScriptLetter[]>;
  /** The tones its script lesson teaches first (`<id>/tones.json`, #1045); a lesson without them starts on its letters. */
  loadScriptTones?: () => Promise<ScriptTones>;
  /** Numbers' spelling module (`<id>/numberWords.ts`, #878): a pack with one writes its number prompts out in words. */
  spellNumber?: SpellNumber;
};

const PACKS: Record<string, PackEntry> = {
  "ko-en": {
    shell: {
      meta: koEnMeta as PackMeta,
      feedback: koEnFeedback,
      matching: koEnMatching as MatchingSettings,
    },
    loadContent: async () => (await import("./ko-en/content.ts")).content,
    loadNotes: async () => (await import("./ko-en/notes.ts")).notes,
    loadScenes: async () => (await import("./ko-en/story.ts")).story.scenes,
    loadMadeUp: async () => (await import("./ko-en/story.ts")).story.madeUp,
    loadScriptLetters: async () =>
      (await import("./ko-en/script.ts")).scriptLetters,
    spellNumber: spellKorean,
  },
  "es-en": {
    shell: {
      meta: esEnMeta as PackMeta,
      feedback: esEnFeedback,
      matching: esEnMatching as MatchingSettings,
    },
    loadContent: async () => (await import("./es-en/content.ts")).content,
    loadNotes: async () => (await import("./es-en/notes.ts")).notes,
    loadScenes: async () => (await import("./es-en/story.ts")).story.scenes,
    loadMadeUp: async () => (await import("./es-en/madeUp.ts")).madeUp,
    spellNumber: spellSpanish,
  },
  "fr-en": {
    shell: {
      meta: frEnMeta as PackMeta,
      feedback: frEnFeedback,
      matching: frEnMatching as MatchingSettings,
    },
    loadContent: async () => (await import("./fr-en/content.ts")).content,
    loadNotes: async () => (await import("./fr-en/notes.ts")).notes,
    loadScenes: async () => (await import("./fr-en/story.ts")).story.scenes,
    loadMadeUp: async () => (await import("./fr-en/madeUp.ts")).madeUp,
    spellNumber: spellFrench,
  },
  "pl-en": {
    shell: {
      meta: plEnMeta as PackMeta,
      feedback: plEnFeedback,
      matching: plEnMatching as MatchingSettings,
    },
    loadContent: async () => (await import("./pl-en/content.ts")).content,
    loadNotes: async () => (await import("./pl-en/notes.ts")).notes,
    loadScenes: async () => (await import("./pl-en/story.ts")).story.scenes,
    loadMadeUp: async () => (await import("./pl-en/madeUp.ts")).madeUp,
    spellNumber: spellPolish,
  },
  "ja-en": {
    shell: {
      meta: jaEnMeta as PackMeta,
      feedback: jaEnFeedback,
      matching: jaEnMatching as MatchingSettings,
    },
    loadContent: async () => (await import("./ja-en/content.ts")).content,
    loadNotes: async () => (await import("./ja-en/notes.ts")).notes,
    loadScenes: async () => (await import("./ja-en/story.ts")).story.scenes,
    loadMadeUp: async () => (await import("./ja-en/madeUp.ts")).madeUp,
    loadScriptLetters: async () =>
      (await import("./ja-en/script.ts")).scriptLetters,
    spellNumber: spellJapanese,
  },
  "zh-en": {
    shell: {
      meta: zhEnMeta as PackMeta,
      feedback: zhEnFeedback,
      matching: zhEnMatching as MatchingSettings,
    },
    loadContent: async () => (await import("./zh-en/content.ts")).content,
    loadNotes: async () => (await import("./zh-en/notes.ts")).notes,
    loadScenes: async () => (await import("./zh-en/story.ts")).story.scenes,
    loadMadeUp: async () => (await import("./zh-en/madeUp.ts")).madeUp,
    loadScriptLetters: async () =>
      (await import("./zh-en/script.ts")).scriptLetters,
    loadScriptTones: async () =>
      (await import("./zh-en/script.ts")).scriptTones,
    spellNumber: spellChinese,
  },
  "de-en": {
    shell: {
      meta: deEnMeta as PackMeta,
      feedback: deEnFeedback,
      matching: deEnMatching as MatchingSettings,
    },
    loadContent: async () => (await import("./de-en/content.ts")).content,
    loadNotes: async () => (await import("./de-en/notes.ts")).notes,
    loadScenes: async () => (await import("./de-en/story.ts")).story.scenes,
    loadMadeUp: async () => (await import("./de-en/madeUp.ts")).madeUp,
    spellNumber: spellGerman,
  },
  ...ENGLISH_COURSES,
};

/** Every course a player can choose, whatever language they speak. */
export function listPacks(): PackMeta[] {
  return Object.values(PACKS).map((p) => p.shell.meta);
}

/** The courses for a player language: those learned from it (the language step's tiles), in registry order. */
export const coursesFor = (lang: string): PackMeta[] =>
  listPacks().filter((p) => p.base.code === lang);

/** Whether a value sent to the server names a language pack. */
export const isPackId = (id: unknown): id is string =>
  typeof id === "string" && Object.hasOwn(PACKS, id);

function packEntry(id: string): PackEntry {
  const entry = Object.hasOwn(PACKS, id) ? PACKS[id] : undefined;

  if (!entry) {
    throw new Error(`Unknown language pack: ${id}`);
  }

  return entry;
}

/** The pack's word notes by item id; empty for a pack without any. Throws for an unknown id. */
export async function loadWordNotes(
  id: string,
): Promise<ReadonlyMap<string, string>> {
  const notes = (await packEntry(id).loadNotes?.()) ?? [];

  return new Map(notes.map((n) => [n.itemId, n.note]));
}

/** The pack's story mode scenes, in order; none for a pack without any. Throws for an unknown id. */
export async function loadScenes(id: string): Promise<Scene[]> {
  return (await packEntry(id).loadScenes?.()) ?? [];
}

/** Whether the pack has made-up words, so the level check can run in it (#769). Throws for an unknown id. */
export const hasMadeUp = (id: string): boolean =>
  packEntry(id).loadMadeUp != null;

/** The pack's made-up words for the level check; none for a pack without any. Throws for an unknown id. */
export async function loadMadeUp(id: string): Promise<string[]> {
  return (await packEntry(id).loadMadeUp?.()) ?? [];
}

/** Whether the pack has a script lesson, which NOT YET on the level check opens (#995). Throws for an unknown id. */
export const hasScriptLesson = (id: string): boolean =>
  packEntry(id).loadScriptLetters != null;

/** The pack's script lesson letters in chart order; none for a pack without a lesson. Throws for an unknown id. */
export async function loadScriptLetters(id: string): Promise<ScriptLetter[]> {
  return (await packEntry(id).loadScriptLetters?.()) ?? [];
}

const NO_TONES: ScriptTones = { tones: [], drill: [] };

/** The tones the pack's script lesson teaches before its letters, tone 1 first, and the letters their drill plays; none for most packs. Throws for an unknown id. */
export async function loadScriptTones(id: string): Promise<ScriptTones> {
  return (await packEntry(id).loadScriptTones?.()) ?? NO_TONES;
}

/** The pack's number spelling, or nothing for a pack whose number prompts are heard only (#878). Throws for an unknown id. */
export const numberSpeller = (id: string): SpellNumber | undefined =>
  packEntry(id).spellNumber;

/** The pack's shell, there at once. Throws for an unknown id. */
export function getPackShell(id: string): PackShell {
  return packEntry(id).shell;
}

/*
 * Hand-rolled on purpose: `import()` already fetches each JSON file once, but
 * screens need a pack that has arrived synchronously (`loadedPack`, read
 * through `useSyncExternalStore`, which takes this subscribe), and a failed
 * fetch must be tried again, which not every browser does for `import()`.
 */
const loading = new Map<string, Promise<LanguagePack>>();
const loaded = new Map<string, LanguagePack>();
const loadedListeners = new Set<() => void>();

/** The whole pack, words and gaps included. Fetched once per id; every caller shares the result. */
export function loadPack(id: string): Promise<LanguagePack> {
  let pending = loading.get(id);

  if (!pending) {
    const entry = packEntry(id);
    const { shell } = entry;

    pending = (async () => {
      try {
        const pack: LanguagePack = { ...shell, ...(await entry.loadContent()) };

        loaded.set(id, pack);

        for (const l of loadedListeners) {
          l();
        }

        return pack;
      } catch (error) {
        // A failed fetch (offline) is dropped so the next ask tries again.
        loading.delete(id);
        throw error;
      }
    })();
    loading.set(id, pending);
  }

  return pending;
}

/** The whole pack if its words and gaps have already arrived. */
export const loadedPack = (id: string): LanguagePack | null =>
  loaded.get(id) ?? null;

/** Calls `onChange` whenever a pack's words and gaps arrive. Returns the unsubscribe. */
export function onPackLoaded(onChange: () => void): () => void {
  loadedListeners.add(onChange);

  return () => void loadedListeners.delete(onChange);
}

/*
 * The lookups below are worked out once per pack object: pack content never
 * changes while the page is open and draws read them every round. React's
 * `cache()` lasts one server request and `useMemo` one component, and these
 * run in both, outside components; the WeakMap lets an unused pack go.
 */
const askable = new WeakMap<
  LanguagePack,
  { words: WordItem[]; gaps: GapPrompt[]; phrases: PhraseItem[] }
>();

/** Every item of the pack, words, grammar points and phrases, retired ones included. */
export const packItems = (pack: LanguagePack): Item[] => [
  ...pack.words,
  ...pack.grammar,
  ...pack.phrases,
];

/** Entries a minigame may ask: retired items, and prompts testing them, are left out. */
function askableEntries(pack: LanguagePack) {
  let cached = askable.get(pack);

  if (!cached) {
    const retiredItems = new Set(
      packItems(pack)
        .filter((i) => i.retired)
        .map((i) => i.id),
    );

    cached = {
      words: pack.words.filter((w) => !w.retired),
      gaps: pack.gaps.filter((g) => !g.retired && !retiredItems.has(g.tests)),
      phrases: pack.phrases.filter((p) => !p.retired),
    };
    askable.set(pack, cached);
  }

  return cached;
}

const itemsById = new WeakMap<LanguagePack, Map<string, Item>>();

/** Any item in the pack by id, retired ones included (word history outlives content, ADR 0007). */
export function findItem(pack: LanguagePack, itemId: string): Item | undefined {
  let byId = itemsById.get(pack);

  if (!byId) {
    byId = new Map<string, Item>(packItems(pack).map((i) => [i.id, i]));
    itemsById.set(pack, byId);
  }

  return byId.get(itemId);
}

export const askableWords = (pack: LanguagePack): WordItem[] =>
  askableEntries(pack).words;

/** The phrases the daily challenge may ask: retired ones are left out. */
export const askablePhrases = (pack: LanguagePack): PhraseItem[] =>
  askableEntries(pack).phrases;

/** Askable words whose tier is at most `maxTier`. */
export const wordsUpToTier = (
  pack: LanguagePack,
  maxTier: number,
): WordItem[] => askableWords(pack).filter((w) => w.tier <= maxTier);

const tiers = new WeakMap<LanguagePack, Map<string, number>>();

/** An item's tier, word, grammar point or phrase (ADR 0009). */
export function itemTier(pack: LanguagePack, itemId: string): number {
  let byId = tiers.get(pack);

  if (!byId) {
    byId = new Map(packItems(pack).map((i) => [i.id, i.tier]));
    tiers.set(pack, byId);
  }

  const tier = byId.get(itemId);

  if (tier === undefined) {
    throw new Error(`Unknown item: ${itemId}`);
  }

  return tier;
}

export const askableGaps = (pack: LanguagePack): GapPrompt[] =>
  askableEntries(pack).gaps;

/** Askable gaps whose tested item's tier is at most `maxTier`. */
export const gapsUpToTier = (
  pack: LanguagePack,
  maxTier: number,
): GapPrompt[] =>
  askableGaps(pack).filter((g) => itemTier(pack, g.tests) <= maxTier);

/**
 * The words font's CSS stack: the fill font that draws the letters Jua lacks
 * (`--font-fill`, `src/fonts/fill.ts`; it has none of Jua's letters, so it
 * goes first, ahead of the size-matched fallback `next/font` adds to Jua),
 * then Jua (`--font-words-face`, `src/fonts/words.ts`), then the pack's
 * system fonts for the characters neither has, then the generic fallback.
 */
export function fontStack(systemFonts: readonly string[] | undefined): string {
  const named = (systemFonts ?? []).map((name) => `"${name}", `).join("");

  return `var(--font-fill), var(--font-words-face), ${named}sans-serif`;
}

/**
 * The CSS stack for a language's native name on the language step. A pack
 * with system fonts (its script isn't in the words font's latin subset) draws
 * it in those alone, so the language step never fetches the words font's
 * slices for that script just for a name (Matt, #559: the phone's own font).
 * Other packs keep the words font.
 */
export function nativeNameFontStack(
  systemFonts: readonly string[] | undefined,
): string {
  if (!systemFonts?.length) {
    return fontStack(systemFonts);
  }

  return `${systemFonts.map((name) => `"${name}"`).join(", ")}, sans-serif`;
}
