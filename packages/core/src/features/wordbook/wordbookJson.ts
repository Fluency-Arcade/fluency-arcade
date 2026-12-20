import { DIRECTIONS } from "../../config/game.ts";
import { isPromptKind } from "../../game/minigames/shared/ids.ts";
import type { Direction, Reason } from "../../game/types.ts";
import {
  dayOf,
  isCount,
  isRecord,
  listFromJson,
} from "../../lib/jsonGuards.ts";
import { TOPICS } from "../../packs/topics.ts";
import type { DueItem } from "./dueToday.ts";
import { FOCUS_KINDS, type FocusKind } from "./focusKinds.ts";
import type { GameRow } from "./gameRows.ts";
import { byLabel, type ItemLabel } from "./itemLabel.ts";
import type { ProgressWeek } from "./progressWeeks.ts";
import type { SpeedGame, SpeedSlot, WordLanes } from "./speedLanes.ts";
import type { TroubleWord } from "./troubleWords.ts";
import type { WeakTopic } from "./weakestTopic.ts";
import type {
  AppWordbook,
  FocusToday,
  GroupedEntry,
  WordbookBoards,
  WordbookDetail,
  WordbookEntry,
  WordbookGroups,
  WordbookKind,
} from "./wordbook.ts";
import type { HistorySquare } from "./wordHistory.ts";

function kindFromJson(v: unknown): WordbookKind | null {
  if (
    !isRecord(v) ||
    !isPromptKind(v.kind) ||
    !isCount(v.right) ||
    !isCount(v.wrong) ||
    !isCount(v.timeouts) ||
    !isCount(v.run)
  ) {
    return null;
  }

  return {
    kind: v.kind,
    right: v.right,
    wrong: v.wrong,
    timeouts: v.timeouts,
    run: v.run,
  };
}

function entryFromJson(v: unknown): WordbookEntry | null {
  if (!isRecord(v) || !Array.isArray(v.kinds)) {
    return null;
  }

  const kinds = v.kinds.map(kindFromJson);
  const firstSeenAt = dayOf(v.firstSeenAt);
  const lastMissedAt = dayOf(v.lastMissedAt);

  if (
    typeof v.itemId !== "string" ||
    !isCount(v.right) ||
    !isCount(v.misses) ||
    !isCount(v.timeouts) ||
    !(v.averageMs === null || isCount(v.averageMs)) ||
    !firstSeenAt ||
    (v.lastMissedAt !== null && !lastMissedAt) ||
    kinds.some((k) => k === null)
  ) {
    return null;
  }

  return {
    itemId: v.itemId,
    kinds: kinds.filter((k) => k !== null),
    right: v.right,
    misses: v.misses,
    timeouts: v.timeouts,
    firstSeenAt,
    lastMissedAt,
    averageMs: v.averageMs,
  };
}

/** A row's label, its days back as dates; null when it doesn't read. */
function labelFromJson(v: unknown): ItemLabel | null {
  if (!isRecord(v)) {
    return null;
  }

  switch (v.label) {
    case "due": {
      const missedAt = dayOf(v.missedAt);

      return isCount(v.recall) && (v.missedAt === null || missedAt)
        ? { label: "due", recall: v.recall, missedAt }
        : null;
    }

    case "learning": {
      const due = dayOf(v.due);

      return due ? { label: "learning", due } : null;
    }

    case "new":
      return isCount(v.answers) ? { label: "new", answers: v.answers } : null;
    case "solid":
      return isCount(v.stability)
        ? { label: "solid", stability: v.stability }
        : null;
    default:
      return null;
  }
}

function groupedFromJson(v: unknown): GroupedEntry | null {
  const entry = entryFromJson(v);

  if (!entry || !isRecord(v)) {
    return null;
  }

  const label = labelFromJson(v.label);
  const lastAt = dayOf(v.lastAt);
  const nextDue = dayOf(v.nextDue);

  return label && lastAt && nextDue
    ? { ...entry, label, lastAt, nextDue, studied: v.studied === true }
    : null;
}

const countOf = (v: unknown) => (isCount(v) ? v : null);

function groupsFromJson(v: unknown): WordbookGroups | null {
  if (
    !isRecord(v) ||
    !isRecord(v.counts) ||
    !isRecord(v.groups) ||
    !isCount(v.tomorrow) ||
    typeof v.whole !== "boolean"
  ) {
    return null;
  }

  const { counts: c, groups: g } = v;
  const counts = byLabel((label) => countOf(c[label]));
  const groups = byLabel((label) => listFromJson(g[label], groupedFromJson));
  const at = dayOf(v.at);

  if (
    !at ||
    counts.due === null ||
    counts.learning === null ||
    counts.new === null ||
    counts.solid === null ||
    !groups.due ||
    !groups.learning ||
    !groups.new ||
    !groups.solid
  ) {
    return null;
  }

  return {
    counts: {
      due: counts.due,
      learning: counts.learning,
      new: counts.new,
      solid: counts.solid,
    },
    tomorrow: v.tomorrow,
    groups: {
      due: groups.due,
      learning: groups.learning,
      new: groups.new,
      solid: groups.solid,
    },
    whole: v.whole,
    at,
  };
}

const isFocusKind = (v: unknown): v is FocusKind =>
  FOCUS_KINDS.some((k) => k === v);

const isWeek = (v: unknown): v is ProgressWeek =>
  isRecord(v) && isCount(v.solid) && (v.right === null || isCount(v.right));

const isDueItem = (v: unknown): v is DueItem =>
  isRecord(v) &&
  typeof v.itemId === "string" &&
  typeof v.recall === "number" &&
  (v.missKind === null || isFocusKind(v.missKind));

const isTroubleWord = (v: unknown): v is TroubleWord =>
  isRecord(v) &&
  typeof v.itemId === "string" &&
  isCount(v.right) &&
  isCount(v.total) &&
  isCount(v.missedLast);

const isWeakTopic = (v: unknown): v is WeakTopic =>
  isRecord(v) &&
  TOPICS.some((topic) => topic === v.topic) &&
  isCount(v.solid) &&
  isCount(v.total);

const isToday = (v: unknown): v is FocusToday =>
  isRecord(v) &&
  Array.isArray(v.due) &&
  v.due.every(isDueItem) &&
  isCount(v.answerMs) &&
  Array.isArray(v.trouble) &&
  v.trouble.every(isTroubleWord) &&
  (v.weakTopic === null || isWeakTopic(v.weakTopic));

const isBoards = (v: unknown): v is WordbookBoards =>
  isRecord(v) &&
  Array.isArray(v.weeks) &&
  v.weeks.every(isWeek) &&
  (v.today === null || isToday(v.today));

/** The mobile app's Wordbook route's answer, the groups' days back as dates; null when it doesn't read. */
export function appWordbookFromJson(v: unknown): AppWordbook | null {
  if (!isRecord(v) || !isBoards(v.boards)) {
    return null;
  }

  const book = groupsFromJson(v.book);

  return (
    book && {
      book,
      boards: v.boards,
      missed: isCount(v.missed) ? v.missed : null,
    }
  );
}

const REASONS = [
  "correct",
  "wrong",
  "timeout",
] as const satisfies readonly Reason[];

const isReason = (v: unknown): v is Reason => REASONS.some((r) => r === v);

const isDirection = (v: unknown): v is Direction | null =>
  v === null || DIRECTIONS.some((d) => d === v);

function squareFromJson(v: unknown): HistorySquare | null {
  const at = isRecord(v) ? dayOf(v.at) : null;

  if (
    !isRecord(v) ||
    !at ||
    typeof v.minigame !== "string" ||
    !isDirection(v.direction) ||
    !isReason(v.outcome) ||
    !(v.answerMs === null || isCount(v.answerMs))
  ) {
    return null;
  }

  return {
    at,
    minigame: v.minigame,
    direction: v.direction,
    outcome: v.outcome,
    answerMs: v.answerMs,
  };
}

/** A BY GAME row's game and direction, its counts and whether it is weak. */
type GameCounts = Omit<GameRow, "strip">;

const isGameCounts = (v: unknown): v is GameCounts & Record<string, unknown> =>
  isRecord(v) &&
  typeof v.minigame === "string" &&
  isDirection(v.direction) &&
  isCount(v.right) &&
  isCount(v.total) &&
  typeof v.weak === "boolean";

const countsOf = ({ minigame, direction, right, total, weak }: GameCounts) => ({
  minigame,
  direction,
  right,
  total,
  weak,
});

function gameFromJson(v: unknown): GameRow | null {
  const strip = isRecord(v) ? listFromJson(v.strip, squareFromJson) : null;

  return isGameCounts(v) && strip ? { ...countsOf(v), strip } : null;
}

const isSpeed = (v: unknown): v is number | null => v === null || isCount(v);

const slotOf = (v: unknown): SpeedSlot | null =>
  isRecord(v) && isSpeed(v.typicalMs) && isCount(v.misses)
    ? { typicalMs: v.typicalMs, misses: v.misses }
    : null;

function laneGameFromJson(v: unknown): SpeedGame | null {
  const slots = isRecord(v) ? listFromJson(v.slots, slotOf) : null;

  return isGameCounts(v) && slots && isSpeed(v.typicalMs)
    ? { ...countsOf(v), typicalMs: v.typicalMs, slots }
    : null;
}

function lanesFromJson(v: unknown): WordLanes | null {
  const at = isRecord(v) ? dayOf(v.at) : null;
  const firstDay = isRecord(v) ? dayOf(v.firstDay) : null;
  const games = isRecord(v) ? listFromJson(v.games, laneGameFromJson) : null;

  return at && firstDay && games ? { at, firstDay, games } : null;
}

/** The word stats route's answer, an opened row's stats, its days back as dates; null when it doesn't read. */
export function wordStatsFromJson(v: unknown): WordbookDetail | null {
  const games = isRecord(v) ? listFromJson(v.games, gameFromJson) : null;
  const firstSeenAt = isRecord(v) ? dayOf(v.firstSeenAt) : null;
  const lanes = isRecord(v) ? lanesFromJson(v.lanes) : null;

  if (
    !isRecord(v) ||
    !games ||
    !firstSeenAt ||
    !lanes ||
    !isCount(v.rightInARow) ||
    !(v.recall === null || isCount(v.recall)) ||
    !isCount(v.right) ||
    !isCount(v.total)
  ) {
    return null;
  }

  return {
    rightInARow: v.rightInARow,
    recall: v.recall,
    right: v.right,
    total: v.total,
    firstSeenAt,
    games,
    lanes,
  };
}
