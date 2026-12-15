import type { AppArcadeGame } from "@/game/minigames/mobileMinigames";

/**
 * Typing race's and Listening's pixel icons, from the web's old minigame
 * cards (round 37, VsPickD), as rows: the main shape, and a second drawn
 * over it in the rival's colour.
 */
export const GAME_ICONS: Record<
  Exclude<AppArcadeGame, "wordbies">,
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
