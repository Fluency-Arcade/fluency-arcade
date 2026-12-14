import type { MinigameId } from "@fluency-arcade/core/game/minigames/shared/ids";

/** The minigames whose cards stand in the MINIGAMES door's window, left to right. */
export const SCENE_GAMES = [
  "word-strike",
  "gap-guard",
  "listening",
] as const satisfies readonly MinigameId[];

/**
 * Each scene minigame's pixel icon, the web's (`GameIcon.tsx`, round 37,
 * VsPickD) as rows: the main shape, and a second drawn over it in the accent
 * colour (or, with `hole`, in the card's colour, cut out of the first).
 */
export const GAME_ICONS: Record<
  (typeof SCENE_GAMES)[number],
  { main: readonly string[]; second: readonly string[]; hole?: true }
> = {
  "word-strike": {
    main: [
      "00111",
      "01110",
      "11100",
      "11111",
      "00111",
      "01110",
      "01100",
      "11000",
    ],
    second: [],
  },
  "gap-guard": {
    main: [
      "1111111",
      "1111111",
      "1111111",
      "1111111",
      "0111110",
      "0011100",
      "0001000",
      "0000000",
    ],
    second: ["0000000", "0001000", "0001000", "0001000"],
    hole: true,
  },
  listening: {
    main: [
      "00010000",
      "00110000",
      "11110000",
      "11110000",
      "11110000",
      "00110000",
      "00010000",
    ],
    second: [
      "00000010",
      "00000001",
      "00000101",
      "00000101",
      "00000101",
      "00000001",
      "00000010",
    ],
  },
};
