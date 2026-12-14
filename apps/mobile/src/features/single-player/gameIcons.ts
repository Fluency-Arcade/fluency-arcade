import type { SINGLE_PLAYER_GAMES } from "@/game/minigames/mobileMinigames";

/**
 * Each Single player game's pixel icon, the web's (`GameIcon.tsx`, round 37,
 * VsPickD) as rows: the main shape, and a second drawn over it in the accent
 * colour.
 */
export const GAME_ICONS: Record<
  (typeof SINGLE_PLAYER_GAMES)[number],
  { main: readonly string[]; second: readonly string[] }
> = {
  "typing-race": {
    main: [
      "11111111",
      "00000000",
      "00000000",
      "11110000",
      "00000000",
      "00000000",
      "11111111",
    ],
    second: ["00000000", "00000000", "00000100", "00000100", "00000100"],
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
