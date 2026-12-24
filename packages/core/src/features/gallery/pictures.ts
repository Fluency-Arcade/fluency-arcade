/**
 * The gallery's pictures (#1292): one 16 × 16 pixel picture per topic, as
 * rows of palette letters (the way `config/pixelArt.ts` holds the hearts),
 * so each app draws them as its own shapes and a pixel can be blank,
 * sketched or painted on its own. Plain data, shared by every pack.
 */
import type { Topic } from "../../packs/topics.ts";

/** The one palette every picture is painted from. */
export const PAINT = {
  ink: "#2A2440",
  white: "#FBF7FC",
  cream: "#FFF1B8",
  gold: "#FFD23F",
  orange: "#F6A04D",
  red: "#FF4D6D",
  darkRed: "#C8323C",
  teal: "#3DD6C0",
  green: "#4CAF6D",
  sky: "#9FDCF5",
  lilac: "#D6C9DD",
  wood: "#B5743A",
} as const;

export type PaintColour = keyof typeof PAINT;

/** The letter a picture's rows write each colour as. */
export const PAINT_LETTERS = {
  ink: "K",
  white: "W",
  cream: "C",
  gold: "G",
  orange: "O",
  red: "R",
  darkRed: "D",
  teal: "T",
  green: "N",
  sky: "S",
  lilac: "L",
  wood: "B",
} as const satisfies Record<PaintColour, string>;

/** A picture's pixels each way. */
export const PICTURE_SIZE = 16;

/** One picture: its colours in paint order (the outline's ink first, the subject next, the background last) and its rows, top to bottom, a letter per pixel. */
export interface Picture {
  colours: readonly PaintColour[];
  rows: readonly string[];
}

export const PICTURES: Record<Topic, Picture> = {
  /** A red bowl with a white band, heaped with noodles, two chopsticks standing in it, a curl of steam. */
  food: {
    colours: ["ink", "red", "white", "cream", "wood", "sky"],
    rows: [
      "SSSSWSSSSSBSSBSS",
      "SSSWSSSSSSBSSBSS",
      "SSSSWSSSSBSSBSSS",
      "SSSSSWSSSBSSBSSS",
      "SSSSWSSSBSSBSSSS",
      "SSSSSKKKBKKBSSSS",
      "SSSKKCCBCCBKKSSS",
      "SSKCCCCCCCCCCKSS",
      "SKKKKKKKKKKKKKKS",
      "SKRRRRRRRRRRRRKS",
      "SKWWWWWWWWWWWWKS",
      "SSKRRRRRRRRRRKSS",
      "SSKRRRRRRRRRRKSS",
      "SSSKRRRRRRRRKSSS",
      "SSSSKKKKKKKKSSSS",
      "BBBBBBBBBBBBBBBB",
    ],
  },
  /** A cream house with a red roof, a teal door and one gold window, on grass. */
  home: {
    colours: ["ink", "red", "cream", "teal", "gold", "sky"],
    rows: [
      "SSSSSSSKKSSSSSSS",
      "SSSSSSKRRKSSSSSS",
      "SSSSSKRRRRKSSSSS",
      "SSSSKRRRRRRKSSSS",
      "SSSKRRRRRRRRKSSS",
      "SSKRRRRRRRRRRKSS",
      "SKKKKKKKKKKKKKKS",
      "SKCCCCCCCCCCCCKS",
      "SKCCCCCCCKKKKCKS",
      "SKCKKKKCCKGGKCKS",
      "SKCKTTKCCKGGKCKS",
      "SKCKTGKCCKKKKCKS",
      "SKCKTTKCCCCCCCKS",
      "SKKKKKKKKKKKKKKS",
      "TTTTTTTTTTTTTTTT",
      "TTTTTTTTTTTTTTTT",
    ],
  },
  /** A tall figure in teal and a small one in gold holding hands, a heart over the small one. */
  people: {
    colours: ["ink", "teal", "gold", "cream", "red", "lilac"],
    rows: [
      "LLLLLLLLLLLLLLLL",
      "LLLKKKLLLLRLRLLL",
      "LLKCCCKLLRRRRRLL",
      "LLKCCCKLLLRRRLLL",
      "LLKCCCKLLLLRLLLL",
      "LLLKKKLLLLLLLLLL",
      "LLKKKKKLLLKKKLLL",
      "LLKTTTKLLKCCCKLL",
      "LKKTTTKKLKCCCKLL",
      "KLKTTTKLKLKKKLLL",
      "LLKTTTKLLKKKKKLL",
      "LLKTKTKLLKGGGKKL",
      "LLKTKTKLLKGGGKLK",
      "LLKTKTKLLKGKGKLL",
      "LLKKLKKLLKKLKKLL",
      "LLLLLLLLLLLLLLLL",
    ],
  },
  /** A big red heart with a white pulse line across it. */
  body: {
    colours: ["ink", "red", "darkRed", "white", "cream"],
    rows: [
      "CCCCCCCCCCCCCCCC",
      "CCCCCCCCCCCCCCCC",
      "CCCKKKCCCCKKKCCC",
      "CCKRRRKCCKRRRKCC",
      "CKRRRRWKKRRRRRKC",
      "CKRRRRWRRRRRRDKC",
      "CKRRRWRWRRRRRDKC",
      "CKRRRWRWRRRRRDKC",
      "CKWWWRRRWRRWWDKC",
      "CCKRRRRRWRWRDKCC",
      "CCCKRRRRWRWDKCCC",
      "CCCCKRRRRWDKCCCC",
      "CCCCCKRRRDKCCCCC",
      "CCCCCCKRDKCCCCCC",
      "CCCCCCCKKCCCCCCC",
      "CCCCCCCCCCCCCCCC",
    ],
  },
  /** A teal suitcase with gold clasps and a red tag, a small white plane above it. */
  travel: {
    colours: ["ink", "teal", "gold", "red", "white", "sky"],
    rows: [
      "SWWSSSSSSSSSSSSS",
      "SWWWWWWWWWWWSSSS",
      "SWWKWKWKWKWWWWSS",
      "SSWWWWWWWWWWWSSS",
      "SSSSSWWWWSSSSSSS",
      "SSSSWWSSSSSSSSSS",
      "SSSSSSSSSSSSSSSS",
      "SSSSSSKKKKSSSSSS",
      "SSSSSSKSSKSSSSSS",
      "SKKKKKKKKKKKKKKS",
      "SKTTGGTTTTGGTTKS",
      "SKKKGGKKKKGGKKKS",
      "SKTTTTTTTTKTTTKS",
      "SKTTTTTTTTRRTTKS",
      "SKTTTTTTTTRRTTKS",
      "SKKKKKKKKKKKKKKS",
    ],
  },
  /** Two buildings, lilac and cream, with gold windows, a street lamp between them. */
  town: {
    colours: ["ink", "lilac", "cream", "gold", "wood", "sky"],
    rows: [
      "SSSSSSSSSSSSSSSS",
      "KKKKKKSSSSSSSSSS",
      "KLLLLKSSSSSSSSSS",
      "KLGGLKSSSSSSSSSS",
      "KLLLLKSSSSSSSSSS",
      "KLGGLKSSSSSSSSSS",
      "KLLLLKSSKSSKKKKK",
      "KLGGLKSKKKSKCCCK",
      "KLLLLKSKGKSKCGCK",
      "KLGGLKSKKKSKCCCK",
      "KLLLLKSSKSSKCGCK",
      "KLGGLKSSKSSKCCCK",
      "KLLLLKSSKSSKCCCK",
      "KLBBLKSSKSSKCBCK",
      "KLBBLKSSKSSKCBCK",
      "BBBBBBBBBBBBBBBB",
    ],
  },
  /** An open book, white pages in a red cover, a gold pencil lying across it. */
  work: {
    colours: ["ink", "red", "white", "gold", "wood", "teal"],
    rows: [
      "TTTTTTTTTTTTTTTT",
      "TTTTTTTTTTTTTKTT",
      "TTTTTTTTTTTKBKTT",
      "TKKKKKKKKKKBBKKT",
      "KRWWWWWKKKGGKWRK",
      "KRWWWWWKKGGKWWRK",
      "KRWWWWWKGGKWWWRK",
      "KRWWWWKGGKWWWWRK",
      "KRWWWKGGKWWWWWRK",
      "KRWWKGGKKWWWWWRK",
      "KRWKGGKKKWWWWWRK",
      "KRKGGKRKKRRRRRRK",
      "TKRRKKKKKKKKKKKT",
      "TTKKTTTTTTTTTTTT",
      "TTTTTTTTTTTTTTTT",
      "TTTTTTTTTTTTTTTT",
    ],
  },
  /** A gold shopping bag with ink handles and a red price tag, two coins beside it. */
  shopping: {
    colours: ["ink", "gold", "orange", "red", "white", "lilac"],
    rows: [
      "LLLLLLLLLLLLLLLL",
      "LLLLLLLLLLLLLLLL",
      "LLLKKKKLLLLLLLLL",
      "LLKLLLLKLLLLLLLL",
      "LLKLLLLKLLLLLLLL",
      "LKKKKKKKKLLLLLLL",
      "LKWGGGGOKLLLKKLL",
      "LKGGGGGOKLLKGGKL",
      "LKGGRRGOKLLKGOKL",
      "LKGRWRROKLLLKKLL",
      "LKGRRRROKLLLLLLL",
      "LKGRRRROKLLKKLLL",
      "LKGGGGGOKLKGGKLL",
      "LKOOOOOOKLKGOKLL",
      "LKKKKKKKKLLKKLLL",
      "LLLLLLLLLLLLLLLL",
    ],
  },
  /** A round green tree on a hill, a gold sun, one white cloud. */
  nature: {
    colours: ["ink", "green", "wood", "gold", "white", "sky"],
    rows: [
      "SGGGSSSSSSSSSSSS",
      "GGGGGSSSSSSWWSSS",
      "GGGGGSSSSSWWWWSS",
      "GGGGGSSSSWWWWWWS",
      "SGGGSSKKKKSSSSSS",
      "SSSSSKNNNNKSSSSS",
      "SSSSKNNNNNNKSSSS",
      "SSSSKNNNNNNKSSSS",
      "SSSSKNNNNNNKSSSS",
      "SSSSSKNNNNKSSSSS",
      "SSSSSSKKKKSSSSSS",
      "SSSSSSKBBKSSSSSS",
      "SSSKKKKBBKKKKSSS",
      "SKKNNNNNNNNNNKKS",
      "KNNNNNNNNNNNNNNK",
      "NNNNNNNNNNNNNNNN",
    ],
  },
  /** A game pad in lilac with a red and a teal button and a gold cross pad. */
  "free-time": {
    colours: ["ink", "lilac", "red", "teal", "gold", "cream"],
    rows: [
      "CCCCCCCCCCCCCCCC",
      "CCCCCCCCCCCCCCCC",
      "CCCKKKKKKKKKKCCC",
      "CCKLLLLLLLLLLKCC",
      "CKLLLLLLLLLLLLKC",
      "KLLLGGLLLLLRRLLK",
      "KLLGGGGLLLLRRLLK",
      "KLLGGGGLLTTLLLLK",
      "KLLLGGLLLTTLLLLK",
      "KLLLLLLLLLLLLLLK",
      "KLLLLLKKKKLLLLLK",
      "KLLLLKCCCCKLLLLK",
      "KLLLKCCCCCCKLLLK",
      "CKKKCCCCCCCCKKKC",
      "CCCCCCCCCCCCCCCC",
      "CCCCCCCCCCCCCCCC",
    ],
  },
};
