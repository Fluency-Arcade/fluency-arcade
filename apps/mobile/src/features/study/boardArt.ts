/** The 3 × 5 chevron of WORDBOOK and the scene's STUDY step: it opens another screen. */
export const CHEVRON_ROWS = ["100", "010", "001", "010", "100"] as const;

/** The options board's ◂ and ▸, 3 × 5, and its ▶ cursor and START's play mark, 4 × 7. */
export const STEP_ROWS = {
  previous: ["001", "011", "111", "011", "001"],
  next: ["100", "110", "111", "110", "100"],
} as const;

export const PLAY_ROWS = [
  "1000",
  "1100",
  "1110",
  "1111",
  "1110",
  "1100",
  "1000",
] as const;
