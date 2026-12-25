/** The agreed sizes of round 72 option A: arrow buttons, row height, gaps between rows and the labels' size. */
export const BOARD_SIZES = { arrow: 36, row: 56, gap: 14, label: 13 } as const;

/**
 * An arrow's `hitSlop`, which makes its touch area Android's 48dp: 6 each
 * side, and 8 up and 4 down, as its row has 4 under it and its label above.
 */
export const ARROW_SLOP = { top: 8, bottom: 4, left: 6, right: 6 } as const;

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
