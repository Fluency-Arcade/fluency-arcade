/**
 * Joining a shared course with a translation layer (#402, ADR 0036): the
 * course has one language's side of every entry, the layer the base
 * language's, keyed by the entry's id. Joined, they make the same pack
 * shapes a hand-written pack has, so no game code knows the difference.
 */
import type {
  Course,
  CourseScene,
  Layer,
  MatchingSettings,
  PackContent,
  PackShell,
  Scene,
} from "./types.ts";

type Entry = { id: string; retired?: boolean };

/**
 * Each entry with its layer's side added by `add`. A retired entry the layer
 * doesn't translate is left out (nothing asks it); any other untranslated
 * entry is a bug that `pnpm check:packs` catches (`layerProblems`).
 */
function joined<E extends Entry, T, J>(
  entries: readonly E[],
  layer: Partial<Record<string, T>>,
  add: (entry: E, translation: T) => J,
): J[] {
  return entries.flatMap((entry) => {
    const translation = Object.hasOwn(layer, entry.id)
      ? layer[entry.id]
      : undefined;

    if (translation === undefined) {
      if (entry.retired) {
        return [];
      }

      throw new Error(`The layer doesn't translate ${entry.id}`);
    }

    return [add(entry, translation)];
  });
}

/** The course's words, gaps, grammar points and phrases in the layer's base language. */
export function joinContent(
  course: Pick<Course, "words" | "phrases" | "grammar" | "gaps">,
  layer: Pick<Layer, "words" | "phrases" | "grammar" | "gaps">,
): PackContent {
  return {
    words: joined(course.words, layer.words, (w, base) => ({ ...w, base })),
    phrases: joined(course.phrases, layer.phrases, (p, base) => ({
      ...p,
      base,
    })),
    grammar: joined(course.grammar, layer.grammar, (g, base) => ({
      ...g,
      base,
    })),
    gaps: joined(course.gaps, layer.gaps, (g, translation) => ({
      ...g,
      translation,
    })),
  };
}

/** The course's scenes in the layer's base language: each line and breakdown part takes the layer's in the same place. */
export function joinScenes(
  scenes: readonly CourseScene[],
  layer: Layer["scenes"],
): Scene[] {
  return joined(scenes, layer, (scene, { name, lines }) => ({
    ...scene,
    name,
    lines: scene.lines.map((line, i) => ({
      ...line,
      base: lines[i].base,
      breakdown: line.breakdown.map((part, j) => ({
        ...part,
        ...lines[i].breakdown[j],
      })),
    })),
  }));
}

/** What the layer has that the shared course doesn't, or leaves out, file by file: none for a layer that translates it all. */
function idProblems(
  file: string,
  entries: readonly Entry[],
  layer: Record<string, unknown>,
): string[] {
  const ids = new Set(entries.map((e) => e.id));

  return [
    ...entries
      .filter((e) => !e.retired && !Object.hasOwn(layer, e.id))
      .map((e) => `${file}.json: no translation for "${e.id}"`),
    ...Object.keys(layer)
      .filter((id) => !ids.has(id))
      .map((id) => `${file}.json: "${id}" is not in the shared course`),
  ];
}

/** A translated scene whose lines, or a line whose breakdown parts, aren't all translated. */
function sceneProblems(
  scenes: readonly CourseScene[],
  layer: Layer["scenes"],
): string[] {
  return scenes.flatMap((scene) => {
    const translated = Object.hasOwn(layer, scene.id)
      ? layer[scene.id]
      : undefined;

    if (!translated) {
      return [];
    }

    if (translated.lines.length !== scene.lines.length) {
      return [
        `scenes.json ${scene.id}: lines translated: ${translated.lines.length} of ${scene.lines.length}`,
      ];
    }

    return scene.lines.flatMap((line, i) => {
      const parts = translated.lines[i].breakdown.length;

      return parts === line.breakdown.length
        ? []
        : [
            `scenes.json ${scene.id} line ${i + 1}: breakdown parts translated: ${parts} of ${line.breakdown.length}`,
          ];
    });
  });
}

/**
 * Where the layer and the shared course don't match (`pnpm check:packs`): an
 * entry or scene it doesn't translate (a retired entry needs none), an id the
 * course doesn't have, or a scene line or breakdown part left out.
 */
export function layerProblems(
  course: Pick<Course, "words" | "phrases" | "grammar" | "gaps"> & {
    scenes: readonly CourseScene[];
  },
  layer: Pick<Layer, "words" | "phrases" | "grammar" | "gaps" | "scenes">,
): string[] {
  return [
    ...idProblems("words", course.words, layer.words),
    ...idProblems("phrases", course.phrases, layer.phrases),
    ...idProblems("grammar", course.grammar, layer.grammar),
    ...idProblems("gaps", course.gaps, layer.gaps),
    ...idProblems("scenes", course.scenes, layer.scenes),
    ...sceneProblems(course.scenes, layer.scenes),
  ];
}

/** Matching settings keyed by answer language, which a layer adds to language by language. */
const BY_LANGUAGE = [
  "foldLetters",
  "ignoreLeadingWords",
  "ignoreWordClassMarkers",
  "ignoreElidedWords",
] as const;

/** The course's matching (its language, typed in target-side games) with the layer's (its base language) over it. */
function joinMatching(
  course: MatchingSettings,
  layer: MatchingSettings = {},
): MatchingSettings {
  const joined = { ...course, ...layer };

  for (const key of BY_LANGUAGE) {
    const [a, b] = [course[key], layer[key]];

    if (a && b) {
      Object.assign(joined, { [key]: { ...a, ...b } });
    }
  }

  return joined;
}

/** The pack's shell, always bundled: the course's meta and the layer's joined, the layer's feedback phrases, and both matchings. */
export function joinShell(
  course: Pick<Course, "meta" | "matching">,
  layer: Pick<Layer, "meta" | "feedback" | "matching">,
): PackShell {
  const { targetName, ...meta } = layer.meta;

  return {
    // The target language is named in the base language, the interface's.
    meta: {
      ...course.meta,
      ...meta,
      target: { ...course.meta.target, name: targetName },
    },
    feedback: layer.feedback,
    matching: joinMatching(course.matching, layer.matching),
  };
}
