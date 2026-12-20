/**
 * Validates every language pack in `src/packs/` (ADR 0007):
 *
 * - each file matches its schema (`src/packs/schema.ts`), with no unknown
 *   fields, exactly one blank per gap sentence, exactly three different options per
 *   gap and the answer among them;
 * - ids are unique across the whole pack, phrases (`phrases.json`) included;
 * - every prompt's `tests` names an item (word or grammar), and a prompt that
 *   is still asked doesn't test a retired item;
 * - no word's main meaning is the bare form of another's clarified one
 *   ("to work" next to "to work (function)"): if two words share a meaning
 *   with different senses, both name their sense; the same for target words
 *   ("bat" next to "bat (animal)");
 * - `meta.json` has a flag, every rectangle on its 24 × 16 grid, and Numbers'
 *   words for plus and minus and its currency are well formed when present,
 *   and its counters pass `counterProblems`
 *   (`src/game/minigames/numbers/counters.ts`);
 * - an optional `notes.json` passes `noteProblems` (`src/packs/notes.ts`); the
 *   web app's tests check it has a loader there;
 * - an optional `scenes.json` (story mode) passes `sceneProblems`
 *   (`src/features/story/scenes.ts`), and the registry loads it;
 * - an optional `madeUp.json` (the level check's made-up words) passes
 *   `madeUpProblems` (`src/packs/madeUp.ts`), and the registry loads it;
 * - an optional `script.json` (the script lesson's letters) passes
 *   `scriptProblems` (`src/features/script/scriptLesson.ts`), and the
 *   registry loads it;
 * - a word's `topics` are one or two real topic ids, none twice (the schema),
 *   and each pack's askable word count per topic is printed (#593); the
 *   same for a gap sentence's `topics`, with its count per topic (#1004).
 *
 *   pnpm check:packs
 */
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { scriptProblems } from "../src/features/script/scriptLesson.ts";
import { sceneProblems } from "../src/features/story/scenes.ts";
import { counterProblems } from "../src/game/minigames/numbers/counters.ts";
import { sentenceProblems } from "../src/game/minigames/sentence-building/sentenceBuildingRounds.ts";
import {
  topicGaps,
  topicWords,
} from "../src/game/minigames/shared/topicWords.ts";
import { normalizeAnswer, withoutClarifier } from "../src/lib/matching.ts";
import {
  askableWords,
  loadMadeUp,
  loadScenes,
  loadScriptLetters,
  packItems,
} from "../src/packs/index.ts";
import { madeUpProblems } from "../src/packs/madeUp.ts";
import { noteProblems } from "../src/packs/notes.ts";
import {
  languagePackSchema,
  madeUpSchema,
  scenesSchema,
  scriptLettersSchema,
  wordNotesSchema,
} from "../src/packs/schema.ts";
import { type Topic, TOPICS } from "../src/packs/topics.ts";
import type { WordItem } from "../src/packs/types.ts";
import { PACKS_DIR, readJson } from "./packJson.mts";

const FILES = [
  "meta",
  "words",
  "grammar",
  "phrases",
  "gaps",
  "feedback",
  "matching",
] as const;

// A count, not a flag: TypeScript would read a flag set inside `fail` as never changing.
let failures = 0;
const fail = (pack: string, message: string) => {
  failures += 1;
  console.error(`✗ ${pack}: ${message}`);
};

for (const dir of readdirSync(PACKS_DIR, { withFileTypes: true }).filter((d) =>
  d.isDirectory(),
)) {
  const name = dir.name;
  const raw: Record<string, unknown> = {};

  for (const file of FILES) {
    const path = join(PACKS_DIR, name, `${file}.json`);

    if (existsSync(path)) {
      raw[file] = readJson(path);
    } else {
      fail(name, `missing ${file}.json`);
    }
  }

  const parsed = languagePackSchema.safeParse(raw);

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      // A short path leaves `index` undefined.
      const [file, index, ...rest]: (PropertyKey | undefined)[] = issue.path;
      const entry =
        typeof index === "number"
          ? (raw[file as string] as { id?: string }[])[index]
          : undefined;
      const where = [
        `${String(file)}.json`,
        typeof index === "number"
          ? `[${index}]${entry?.id ? ` ${entry.id}` : ""}`
          : index,
        ...rest,
      ]
        .filter((p) => p !== undefined)
        .join(" ");

      fail(name, `${where}: ${issue.message}`);
    }

    continue;
  }

  const pack = parsed.data;

  if (pack.meta.id !== name) {
    fail(name, `meta.json id "${pack.meta.id}" doesn't match the folder name`);
  }

  const seen = new Map<string, string>();
  const entries = [
    ...pack.words.map((e) => ["words", e] as const),
    ...pack.grammar.map((e) => ["grammar", e] as const),
    ...pack.phrases.map((e) => ["phrases", e] as const),
    ...pack.gaps.map((e) => ["gaps", e] as const),
  ];

  for (const [file, e] of entries) {
    const first = seen.get(e.id);

    if (first) {
      fail(name, `duplicate id "${e.id}" in ${first}.json and ${file}.json`);
    } else {
      seen.set(e.id, file);
    }
  }

  const items = new Map(packItems(pack).map((i) => [i.id, i]));

  for (const gap of pack.gaps) {
    const item = items.get(gap.tests);

    if (!item) {
      fail(
        name,
        `gaps.json ${gap.id}: tests "${gap.tests}", which is not an item`,
      );
    } else if (item.retired && !gap.retired) {
      fail(name, `gaps.json ${gap.id}: tests retired item "${gap.tests}"`);
    }

    for (const problem of sentenceProblems(gap)) {
      fail(name, `gaps.json ${gap.id}: ${problem}`);
    }
  }

  // Keyed like Word Strike's prompt cards, so "to sleep" and "sleep" stay apart.
  const key = (text: string) =>
    normalizeAnswer(text, pack.matching, pack.meta.base.code, {
      keepWordClassMarkers: true,
    });
  const isBare = (w: WordItem) => withoutClarifier(w.base[0]) === w.base[0];
  const words = askableWords(pack);
  const bare = new Map(words.filter(isBare).map((w) => [key(w.base[0]), w]));

  for (const w of words.filter((w) => !isBare(w))) {
    const other = bare.get(key(withoutClarifier(w.base[0])));

    if (other) {
      fail(
        name,
        `words.json ${other.id}: "${other.base[0]}" needs a clarifier, as ${w.id} is "${w.base[0]}"`,
      );
    }
  }

  // The same for a target word's context: "bat (animal)" beside a bare "bat".
  const targetKey = (text: string) =>
    normalizeAnswer(text, pack.matching, pack.meta.target.code, {
      keepWordClassMarkers: true,
    });
  const plain = new Map(
    words
      .filter((w) => withoutClarifier(w.target) === w.target)
      .map((w) => [targetKey(w.target), w]),
  );

  for (const w of words.filter(
    (w) => withoutClarifier(w.target) !== w.target,
  )) {
    const other = plain.get(targetKey(withoutClarifier(w.target)));

    if (other) {
      fail(
        name,
        `words.json ${other.id}: "${other.target}" needs a clarifier, as ${w.id} is "${w.target}"`,
      );
    }
  }

  if (pack.meta.counters) {
    for (const problem of counterProblems(pack.meta.counters, pack.words)) {
      fail(name, problem);
    }
  }

  const notesPath = join(PACKS_DIR, name, "notes.json");
  const notes = existsSync(notesPath)
    ? wordNotesSchema.safeParse(readJson(notesPath))
    : null;

  if (notes && !notes.success) {
    for (const issue of notes.error.issues) {
      fail(name, `notes.json ${issue.path.join(" ")}: ${issue.message}`);
    }
  } else if (notes) {
    for (const problem of noteProblems(notes.data, packItems(pack))) {
      fail(name, problem);
    }
  }

  const scenesPath = join(PACKS_DIR, name, "scenes.json");
  const scenes = existsSync(scenesPath)
    ? scenesSchema.safeParse(readJson(scenesPath))
    : null;

  if (scenes && !scenes.success) {
    for (const issue of scenes.error.issues) {
      fail(name, `scenes.json ${issue.path.join(" ")}: ${issue.message}`);
    }
  } else if (scenes) {
    for (const problem of sceneProblems(scenes.data, [
      ...pack.words,
      ...pack.grammar,
    ])) {
      fail(name, problem);
    }

    if ((await loadScenes(name)).length !== scenes.data.length) {
      fail(name, "scenes.json has no loader in src/packs/index.ts");
    }
  }

  const madeUpPath = join(PACKS_DIR, name, "madeUp.json");
  const madeUp = existsSync(madeUpPath)
    ? madeUpSchema.safeParse(readJson(madeUpPath))
    : null;

  if (madeUp && !madeUp.success) {
    for (const issue of madeUp.error.issues) {
      fail(name, `madeUp.json ${issue.path.join(" ")}: ${issue.message}`);
    }
  } else if (madeUp) {
    for (const problem of madeUpProblems(madeUp.data, [
      ...pack.words,
      ...pack.grammar,
    ])) {
      fail(name, problem);
    }

    if ((await loadMadeUp(name)).length !== madeUp.data.length) {
      fail(name, "madeUp.json has no loader in src/packs/index.ts");
    }
  }

  const scriptPath = join(PACKS_DIR, name, "script.json");
  const script = existsSync(scriptPath)
    ? scriptLettersSchema.safeParse(readJson(scriptPath))
    : null;

  if (script && !script.success) {
    for (const issue of script.error.issues) {
      fail(name, `script.json ${issue.path.join(" ")}: ${issue.message}`);
    }
  } else if (script) {
    for (const problem of scriptProblems(script.data)) {
      fail(name, problem);
    }

    if ((await loadScriptLetters(name)).length !== script.data.length) {
      fail(name, "script.json has no loader in src/packs/index.ts");
    }
  }

  if (failures === 0) {
    console.log(
      `✓ ${name}: ${pack.words.length} words, ${pack.grammar.length} grammar items, ${pack.phrases.length} phrases, ${pack.gaps.length} gaps, ${notes?.data?.length ?? 0} notes, ${scenes?.data?.length ?? 0} scenes, ${madeUp?.data?.length ?? 0} made-up words, ${script?.data?.length ?? 0} script letters`,
    );

    // Askable words and gap sentences per topic (#593, #1004): a topic is
    // offered for each text from TOPIC_MIN_WORDS.
    const perTopic = (count: (topic: Topic) => number) =>
      TOPICS.map((topic) => `${topic} ${String(count(topic))}`).join(", ");

    console.log(
      words.some((w) => w.topics)
        ? `  topics: ${perTopic((t) => topicWords(pack, t).length)}`
        : "  topics: none tagged yet",
    );
    console.log(
      pack.gaps.some((g) => g.topics)
        ? `  sentence topics: ${perTopic((t) => topicGaps(pack, t).length)}`
        : "  sentence topics: none tagged yet",
    );
  }
}

if (failures > 0) {
  process.exit(1);
}
