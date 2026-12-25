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
 *   registry loads it, as it does an optional `tones.json` (its tones),
 *   whose drill passes `toneProblems` (`src/features/script/tones.ts`);
 * - a word's `topics` are one or two real topic ids, none twice (the schema),
 *   and each pack's askable word count per topic is printed (#593); the
 *   same for a gap sentence's `topics`, with its count per topic (#1004);
 * - each topic a pack offers cuts into word lessons (`lessonProblems`,
 *   `src/features/lessons/topicLessons.ts`): no more than a topic tile's
 *   squares hold, and every word in one (#1299);
 * - a word's optional `wordType` and a grammar point's `group` are real ids
 *   (the schema), and each pack's askable word count per word type, with
 *   how many have none, and its grammar point count per group are printed
 *   (#1204);
 * - a shared course (`en/`, #402) matches its schemas, and each of its
 *   translation layers (`en-<base>/`) matches its own and passes
 *   `layerProblems` (`src/packs/course.ts`): no entry, scene, line or
 *   breakdown part left untranslated (a retired entry needs none), and no id
 *   the course doesn't have; its joined shell is the one the registry loads.
 *   The joined pack is then checked like any other.
 *
 *   pnpm check:packs
 */
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";

import type { z } from "zod";

import { lessonProblems } from "../src/features/lessons/topicLessons.ts";
import { scriptProblems } from "../src/features/script/scriptLesson.ts";
import { toneProblems } from "../src/features/script/tones.ts";
import { sceneProblems } from "../src/features/story/scenes.ts";
import { counterProblems } from "../src/game/minigames/numbers/counters.ts";
import { sentenceProblems } from "../src/game/minigames/sentence-building/sentenceBuildingRounds.ts";
import {
  topicGaps,
  topicWords,
} from "../src/game/minigames/shared/topicWords.ts";
import { normalizeAnswer, withoutClarifier } from "../src/lib/matching.ts";
import {
  joinContent,
  joinScenes,
  joinShell,
  layerProblems,
} from "../src/packs/course.ts";
import { GRAMMAR_GROUPS } from "../src/packs/grammarGroups.ts";
import {
  askableWords,
  getPackShell,
  loadMadeUp,
  loadScenes,
  loadScriptLetters,
  loadScriptTones,
  packItems,
} from "../src/packs/index.ts";
import { madeUpProblems } from "../src/packs/madeUp.ts";
import { noteProblems } from "../src/packs/notes.ts";
import {
  courseScenesSchema,
  courseSchema,
  languagePackSchema,
  layerSchema,
  madeUpSchema,
  scenesSchema,
  scriptLettersSchema,
  scriptTonesSchema,
  wordNotesSchema,
} from "../src/packs/schema.ts";
import { type Topic, TOPICS } from "../src/packs/topics.ts";
import type { Course, CourseScene, WordItem } from "../src/packs/types.ts";
import { WORD_TYPES } from "../src/packs/wordTypes.ts";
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

/** A shared course's files, and the optional ones a translation layer adds. */
const COURSE_FILES = [
  "meta",
  "words",
  "grammar",
  "phrases",
  "gaps",
  "matching",
] as const;
const LAYER_FILES = [
  "meta",
  "feedback",
  "words",
  "grammar",
  "phrases",
  "gaps",
  "scenes",
] as const;

// A count, not a flag: TypeScript would read a flag set inside `fail` as never changing.
let failures = 0;
const fail = (pack: string, message: string) => {
  failures += 1;
  console.error(`✗ ${pack}: ${message}`);
};

/** The folder's JSON files by name, each one missing failed (an optional one only read). */
function readFiles(
  name: string,
  files: readonly string[],
  optional: readonly string[] = [],
): Record<string, unknown> {
  const raw: Record<string, unknown> = {};

  for (const file of [...files, ...optional]) {
    const path = join(PACKS_DIR, name, `${file}.json`);

    if (existsSync(path)) {
      raw[file] = readJson(path);
    } else if (files.includes(file)) {
      fail(name, `missing ${file}.json`);
    }
  }

  return raw;
}

/** Each schema issue as a failure, naming the file, the entry and its id. */
function reportIssues(
  name: string,
  issues: z.core.$ZodIssue[],
  raw: Record<string, unknown>,
) {
  for (const issue of issues) {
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
}

const dirs = readdirSync(PACKS_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

/** Shared courses are named by their language alone (`en`); a layer by the course and its base (`en-ko`). */
const courses = new Map<
  string,
  { course: Course; scenes: CourseScene[] } | null
>();

for (const name of dirs.filter((d) => !d.includes("-"))) {
  const { scenes: scenesJson, ...raw } = readFiles(name, [
    ...COURSE_FILES,
    "scenes",
  ]);
  const course = courseSchema.safeParse(raw);
  const scenes = courseScenesSchema.safeParse(scenesJson);

  if (!course.success) {
    reportIssues(name, course.error.issues, raw);
  }

  // A missing scenes.json has already failed in `readFiles`.
  if (!scenes.success && scenesJson !== undefined) {
    for (const issue of scenes.error.issues) {
      fail(name, `scenes.json ${issue.path.join(" ")}: ${issue.message}`);
    }
  }

  courses.set(
    name,
    course.success && scenes.success
      ? { course: course.data, scenes: scenes.data }
      : null,
  );

  if (course.success && scenes.success) {
    console.log(
      `✓ ${name}: shared course, ${course.data.words.length} words, ${course.data.gaps.length} gaps, ${scenes.data.length} scenes`,
    );
  }
}

/**
 * A layer's pack: its files checked and joined with the shared course's, or
 * nothing if either fails. The joined scenes come with it.
 */
function joinedPack(name: string, courseName: string) {
  const shared = courses.get(courseName);
  const raw = readFiles(name, LAYER_FILES, ["matching"]);
  const layer = layerSchema.safeParse(raw);

  if (!layer.success) {
    reportIssues(name, layer.error.issues, raw);

    return null;
  }

  if (!shared) {
    fail(name, `its shared course ${courseName}/ has failures`);

    return null;
  }

  const problems = layerProblems(
    { ...shared.course, scenes: shared.scenes },
    layer.data,
  );

  for (const problem of problems) {
    fail(name, problem);
  }

  if (problems.length > 0) {
    return null;
  }

  const shell = joinShell(shared.course, layer.data);

  // A layer file the registry doesn't load (its matching.json, say) would be checked but never played.
  if (!isDeepStrictEqual(getPackShell(name), shell)) {
    fail(
      name,
      "its registry entry (src/packs/index.ts) doesn't load the meta.json, feedback.json and matching.json checked here",
    );
  }

  return {
    raw: {
      ...shell,
      ...joinContent(shared.course, layer.data),
    },
    scenes: joinScenes(shared.scenes, layer.data.scenes),
  };
}

/** A folder's optional JSON file, if it has one. */
const optionalJson = (name: string, file: string) => {
  const path = join(PACKS_DIR, name, file);

  return existsSync(path) ? readJson(path) : undefined;
};

for (const name of dirs.filter((d) => d.includes("-"))) {
  const courseName = name.split("-")[0];
  const isLayer = courses.has(courseName);
  const layered = isLayer ? joinedPack(name, courseName) : null;

  if (isLayer && !layered) {
    continue;
  }

  const raw = layered?.raw ?? readFiles(name, FILES);
  const parsed = languagePackSchema.safeParse(raw);

  if (!parsed.success) {
    reportIssues(name, parsed.error.issues, raw);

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

  for (const problem of lessonProblems(pack)) {
    fail(name, problem);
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

  const scenesJson = layered?.scenes ?? optionalJson(name, "scenes.json");
  const scenes =
    scenesJson === undefined ? null : scenesSchema.safeParse(scenesJson);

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

  // A layer's made-up words are its shared course's: they are all in the language taught.
  const madeUpJson = optionalJson(isLayer ? courseName : name, "madeUp.json");
  const madeUp =
    madeUpJson === undefined ? null : madeUpSchema.safeParse(madeUpJson);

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

  const tonesPath = join(PACKS_DIR, name, "tones.json");
  const tones = existsSync(tonesPath)
    ? scriptTonesSchema.safeParse(readJson(tonesPath))
    : null;

  if (tones && !tones.success) {
    for (const issue of tones.error.issues) {
      fail(name, `tones.json ${issue.path.join(" ")}: ${issue.message}`);
    }
  } else if (tones) {
    for (const problem of toneProblems(pack.words, tones.data)) {
      fail(name, problem);
    }

    if (
      (await loadScriptTones(name)).tones.length !== tones.data.tones.length
    ) {
      fail(name, "tones.json has no loader in src/packs/index.ts");
    }
  }

  if (failures === 0) {
    console.log(
      `✓ ${name}: ${pack.words.length} words, ${pack.grammar.length} grammar items, ${pack.phrases.length} phrases, ${pack.gaps.length} gaps, ${notes?.data?.length ?? 0} notes, ${scenes?.data?.length ?? 0} scenes, ${madeUp?.data?.length ?? 0} made-up words, ${script?.data?.length ?? 0} script letters`,
    );

    // Askable words and gap sentences per topic (#593, #1004): a topic is
    // offered for each text from TOPIC_MIN_WORDS.
    const perId = <Id extends string>(
      ids: readonly Id[],
      count: (id: Id) => number,
    ) => ids.map((id) => `${id} ${String(count(id))}`).join(", ");
    const perTopic = (count: (topic: Topic) => number) => perId(TOPICS, count);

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

    // Word types and grammar groups (#1204): words stay untagged until
    // their pack's content PR, grammar points never are.
    const points = pack.grammar.filter((g) => !g.retired);

    console.log(
      `  word types: ${perId(WORD_TYPES, (type) => words.filter((w) => w.wordType === type).length)}, none ${String(words.filter((w) => !w.wordType).length)}`,
    );
    console.log(
      points.length > 0
        ? `  grammar groups: ${perId(GRAMMAR_GROUPS, (group) => points.filter((g) => g.group === group).length)}`
        : "  grammar groups: no grammar points",
    );
  }
}

if (failures > 0) {
  process.exit(1);
}
