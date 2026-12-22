/** How many colours, and how many markers, a word stats page's games have. */
const LOOK_COUNT = 6;

/**
 * A game's colour and marker by its place in the page's games: the n-th of
 * each for the first six, then each lap shifts the marker on by one, so no
 * two games share both (a word can have six games and directions).
 */
export const lookOf = (look: number) => ({
  colour: look % LOOK_COUNT,
  shape: (look + Math.floor(look / LOOK_COUNT)) % LOOK_COUNT,
});
