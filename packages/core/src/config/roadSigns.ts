/** Road signs runs (#1318): a word on a sign that stands for its sign time and is gone, then picked from four meanings. */
export const ROAD_SIGNS = {
  /** The sign time at stage 1 and the shortest it gets. HARD keeps NORMAL's times: its two signs are what is harder. */
  signMs: {
    easy: { startMs: 2_200, floorMs: 550 },
    normal: { startMs: 1_600, floorMs: 400 },
    hard: { startMs: 1_600, floorMs: 400 },
  },
  /** Each stage's sign time is this share of the last one's. */
  stageShare: 0.85,
  /** Time to pick a sign's meaning, the same at every stage: the speed is in the reading. */
  answerMs: { easy: 8_000, normal: 6_000, hard: 6_000 },
  /** Signs that pass before the answers show. */
  signs: { easy: 1, normal: 1, hard: 2 },
  /** Signs read right that clear a stage. */
  stageSigns: 5,
  /** A sign's ride in, and its ride out. */
  rideMs: 200,
  /** HARD: the road is empty this long between its two signs. */
  betweenMs: 300,
} as const;
