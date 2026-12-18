/**
 * The duel's sound effects and the shared controls' UI sounds as data
 * (ADR 0016): each sound is a few chiptune voices. The web app synthesises
 * them when they play; the mobile app plays WAV files rendered from this
 * table. Pure, so `node --test` can check every sound without listening.
 */
import { COMBO_SEMITONES } from "./comboPitch.ts";

export const DUEL_SOUND_NAMES = [
  "count",
  "go",
  "right",
  "comeback",
  "stageClear",
  "heartBreak",
  "tick",
  "win",
  "lose",
  "dailyDone",
] as const satisfies readonly string[];

/**
 * Avalanche run's sounds (#940): GO's whoosh, a blip per word typed right
 * rising a step for each word of a streak (`WORD_RIGHT_STEPS`), a wrong
 * word's thud, the streak arpeggio, STEEPER!'s horn, the snow's rumble while
 * it is close, and the crash when it catches Stik.
 */
export const WORD_RIGHT_STEPS = [
  "wordRight1",
  "wordRight2",
  "wordRight3",
  "wordRight4",
  "wordRight5",
] as const satisfies readonly string[];

export const AVALANCHE_SOUND_NAMES = [
  "whoosh",
  ...WORD_RIGHT_STEPS,
  "slip",
  "streak",
  "steeper",
  "rumble",
  "caught",
] as const satisfies readonly string[];

/** The UI sounds: a press, a toggle group or tab switch, a dialog opening and closing. */
export const UI_SOUND_NAMES = [
  "click",
  "toggle",
  "open",
  "close",
] as const satisfies readonly string[];

/**
 * A right answer's coin up an arcade game's combo (#941, #942): `right`, then
 * a step higher (`COMBO_SEMITONES`) for each right answer in a row, staying
 * on the top step.
 */
export const RIGHT_STEPS = [
  "right",
  "rightX2",
  "rightX3",
  "rightX4",
] as const satisfies readonly string[];

/** Wordbies' own sounds (#941): the combo's higher coins, a +0 knockout's duller one, a wrong answer's buzz and the groan of a Wordbie close to Stik. */
export const WORDBIES_SOUND_NAMES = [
  "rightX2",
  "rightX3",
  "rightX4",
  "rightLate",
  "miss",
  "groan",
] as const satisfies readonly string[];

/** Ticket office's PAID up a combo (#942): the stamp, then each step of `RIGHT_STEPS`' coin. */
export const PAID_STEPS = [
  "paid",
  "paidX2",
  "paidX3",
  "paidX4",
] as const satisfies readonly string[];

/**
 * Dance-off's and Ticket office's own sounds (#942): the record scratch of a
 * lost combo; the ding of a traveller stepping up, the printer's tick per
 * digit, PAID's and VOID's stamps and RUSH HOUR's station chime.
 */
export const ARCADE_DUEL_SOUND_NAMES = [
  "scratch",
  "ding",
  "printTick",
  ...PAID_STEPS,
  "voided",
  "rushHour",
] as const satisfies readonly string[];

export const SOUND_NAMES = [
  ...DUEL_SOUND_NAMES,
  ...AVALANCHE_SOUND_NAMES,
  ...WORDBIES_SOUND_NAMES,
  ...ARCADE_DUEL_SOUND_NAMES,
  ...UI_SOUND_NAMES,
] as const;

export type SoundName = (typeof SOUND_NAMES)[number];
export type UiSoundName = (typeof UI_SOUND_NAMES)[number];

export const isUiSound = (name: SoundName): name is UiSoundName =>
  UI_SOUND_NAMES.some((n) => n === name);

/** One note: when it starts and how long it lasts (ms, from the sound's start), and its gain before the master. */
interface Timing {
  start: number;
  length: number;
  level: number;
}

/**
 * A square (the chiptune lead) or triangle (soft bass and bells) note at
 * `freq` Hz, ramping to `slideTo` over its length when set; or a burst of
 * noise, the crack of a breaking heart.
 */
export type Voice = Timing &
  (
    | { wave: "square" | "triangle"; freq: number; slideTo?: number }
    | { wave: "noise" }
  );

const square = (
  freq: number,
  start: number,
  length: number,
  level: number,
): Voice => ({
  wave: "square",
  freq,
  start,
  length,
  level,
});
const slide = (
  wave: "square" | "triangle",
  freq: number,
  slideTo: number,
  start: number,
  length: number,
  level: number,
): Voice => ({ wave, freq, slideTo, start, length, level });
const noise = (start: number, length: number, level: number): Voice => ({
  wave: "noise",
  start,
  length,
  level,
});
const triangle = (
  freq: number,
  start: number,
  length: number,
  level: number,
): Voice => ({
  wave: "triangle",
  freq,
  start,
  length,
  level,
});

// Note frequencies in Hz.
const C3 = 130.81;
const F3 = 174.61;
const G3 = 196;
const C4 = 261.63;
const E4b = 311.13;
const G4 = 392;
const A4 = 440;
const C5 = 523.25;
const E5 = 659.25;
const G5 = 783.99;
const A5 = 880;
const B5 = 987.77;
const C6 = 1046.5;
const D6 = 1174.66;
const E6 = 1318.51;
const G6 = 1567.98;
const C7 = 2093;

/** `voices` `ms` later. */
const after = (voices: Voice[], ms: number): Voice[] =>
  voices.map((v) => ({ ...v, start: v.start + ms }));

/** `voices` `semitones` higher. */
const raised = (voices: Voice[], semitones: number): Voice[] =>
  voices.map((v) =>
    v.wave === "noise" ? v : { ...v, freq: v.freq * 2 ** (semitones / 12) },
  );

/** A right answer: a two-note coin, up. */
const right: Voice[] = [square(E5, 0, 60, 0.5), square(B5, 60, 110, 0.5)];

/** PAID's stamp: a ka-chunk, noise over a low thump. */
const stamp: Voice[] = [
  noise(0, 50, 0.5),
  slide("triangle", 160, 60, 0, 110, 0.6),
];

/** VOID's stamp: shorter and duller. */
const dullStamp: Voice[] = [
  noise(0, 40, 0.35),
  slide("triangle", 120, 50, 0, 100, 0.5),
];

/** How long a stamp lands before what follows it. */
const STAMP_MS = 80;
const DULL_STAMP_MS = 50;

/** How long after the heart's crack a lost combo's record scratch starts, so both are heard. */
const SCRATCH_AFTER_MS = 50;

/** A station chime: ding-dong, two bell notes over a low one. */
const chime: Voice[] = [
  triangle(E5, 0, 300, 0.5),
  triangle(C5, 320, 450, 0.5),
  triangle(C4, 0, 770, 0.3),
];

const heartBreak: Voice[] = [
  { wave: "noise", start: 0, length: 60, level: 0.5 },
  {
    wave: "square",
    freq: 330,
    slideTo: 110,
    start: 0,
    length: 260,
    level: 0.45,
  },
];

export const SOUNDS: Record<SoundName, Voice[]> = {
  /** 3, 2 and 1 of the countdown: a plain beep. */
  count: [square(A4, 0, 90, 0.5)],
  /** GO!: higher and longer. */
  go: [square(A5, 0, 300, 0.6), triangle(A4, 0, 300, 0.5)],
  right,
  /** A COMEBACK: a brighter four-note sparkle, like the band's sparks. */
  comeback: [
    square(G5, 0, 50, 0.45),
    square(C6, 50, 50, 0.45),
    square(E6, 100, 50, 0.45),
    square(G6, 150, 140, 0.45),
  ],
  /** The right answer that clears a stage: a rising arpeggio, its top note held over a bass. */
  stageClear: [
    square(C5, 0, 70, 0.5),
    square(E5, 70, 70, 0.5),
    square(G5, 140, 70, 0.5),
    square(C6, 210, 220, 0.5),
    triangle(C4, 0, 430, 0.5),
  ],
  /** Your heart breaks: a crack, then a falling buzz. */
  heartBreak,
  /** One fuse segment lost near the end: a soft, short click. */
  tick: [triangle(C6, 0, 30, 0.5)],
  /** A solo NEW BEST!: a short fanfare. */
  win: [
    square(C5, 0, 110, 0.5),
    square(C5, 130, 110, 0.5),
    square(G5, 260, 110, 0.5),
    square(C6, 390, 330, 0.5),
    triangle(C4, 0, 240, 0.5),
    triangle(G3, 260, 460, 0.5),
  ],
  /** Game over without a win: three falling notes and a sagging low one. */
  lose: [
    square(G4, 0, 150, 0.45),
    square(E4b, 160, 150, 0.45),
    square(C4, 320, 150, 0.45),
    {
      wave: "square",
      freq: G3,
      slideTo: F3,
      start: 480,
      length: 400,
      level: 0.45,
    },
    triangle(C3, 480, 400, 0.4),
  ],
  /** A daily challenge's end, DAILY DONE: a quick rising arpeggio, its top note held over a bass. */
  dailyDone: [
    square(G4, 0, 80, 0.45),
    square(C5, 80, 80, 0.45),
    square(E5, 160, 80, 0.45),
    square(G5, 240, 80, 0.45),
    square(C6, 320, 80, 0.45),
    square(E6, 400, 420, 0.45),
    triangle(C4, 0, 400, 0.45),
    triangle(G3, 400, 420, 0.45),
  ],
  /** The arcade games' combo: right's coin a step higher (`COMBO_SEMITONES`) for each right answer in a row. */
  rightX2: raised(right, COMBO_SEMITONES[1]),
  rightX3: raised(right, COMBO_SEMITONES[2]),
  rightX4: raised(right, COMBO_SEMITONES[3]),
  /** A +0 knockout: a shorter, quieter coin, its top note lower. */
  rightLate: [square(E5, 0, 50, 0.4), square(A5, 50, 80, 0.32)],
  /** A wrong answer as the input locks: a short, low buzz. */
  miss: [slide("square", 140, 110, 0, 140, 0.38), square(147, 0, 140, 0.25)],
  /** A Wordbie close to Stik: a low groan, falling. */
  groan: [
    slide("triangle", 220, 160, 0, 380, 0.45),
    slide("square", 110, 90, 0, 380, 0.18),
  ],
  /** A ×2 or longer combo lost in Dance-off: a record scratch, just after the heart's crack. */
  scratch: after(
    [noise(0, 80, 0.4), slide("square", 900, 150, 0, 180, 0.32)],
    SCRATCH_AFTER_MS,
  ),
  /** A traveller steps up to Ticket office's window: one bell, ding. */
  ding: [triangle(E6, 0, 200, 0.4), triangle(E5, 0, 200, 0.2)],
  /** A digit printed on the ticket: a tick as quiet as a UI sound, since it comes with every key. */
  printTick: [triangle(G6, 0, 22, 0.2)],
  /** PAID: the stamp, then the combo's coin. */
  paid: [...stamp, ...after(right, STAMP_MS)],
  paidX2: [...stamp, ...after(raised(right, COMBO_SEMITONES[1]), STAMP_MS)],
  paidX3: [...stamp, ...after(raised(right, COMBO_SEMITONES[2]), STAMP_MS)],
  paidX4: [...stamp, ...after(raised(right, COMBO_SEMITONES[3]), STAMP_MS)],
  /** VOID: the dull stamp, then the heart breaks. */
  voided: [...dullStamp, ...after(heartBreak, DULL_STAMP_MS)],
  /** The PAID that brings RUSH HOUR: the stamp, then the station chime in place of the stage sound. */
  rushHour: [...stamp, ...after(chime, STAMP_MS)],
  /*
   * Avalanche run's sounds. A word's blip comes every second or two, so it
   * is shorter and quieter than `right`.
   */
  /** GO in Avalanche run: a snowy whoosh as the sledge sets off. */
  whoosh: [noise(0, 200, 0.22), slide("triangle", 300, 900, 0, 200, 0.25)],
  /** A word typed right: one quiet blip, a step of the scale higher for each word of the streak. */
  wordRight1: [square(G5, 0, 40, 0.28)],
  wordRight2: [square(A5, 0, 40, 0.28)],
  wordRight3: [square(B5, 0, 40, 0.28)],
  wordRight4: [square(C6, 0, 40, 0.28)],
  wordRight5: [square(D6, 0, 40, 0.28)],
  /** A wrong word: a soft, low thud. */
  slip: [noise(0, 40, 0.25), slide("triangle", 180, 90, 0, 130, 0.55)],
  /** A streak of 5, 10…: a quick rising arpeggio, COMEBACK's shape. */
  streak: [
    square(G5, 0, 45, 0.4),
    square(C6, 45, 45, 0.4),
    square(E6, 90, 45, 0.4),
    square(G6, 135, 130, 0.4),
  ],
  /** STEEPER!: a two-note horn, its second note sliding down. */
  steeper: [
    square(E5, 0, 140, 0.45),
    slide("square", C5, A4, 160, 280, 0.45),
    triangle(C4, 0, 440, 0.4),
  ],
  /** The snow close behind: a low pulse, repeated while it stays close. */
  rumble: [noise(0, 120, 0.15), slide("triangle", 72, 48, 0, 260, 0.6)],
  /** CAUGHT!: a crash and a long fall. */
  caught: [
    noise(0, 250, 0.55),
    slide("square", 400, 60, 0, 520, 0.42),
    slide("triangle", 120, 40, 0, 520, 0.6),
  ],
  /*
   * UI sounds: shorter than the shortest duel sound (tick, 30 ms) and at most
   * half as loud as the quietest duel voice (0.4), so one under a duel sound
   * never masks it.
   */
  /** A Button press or a menu pick: one soft, high blip. */
  click: [triangle(C7, 0, 20, 0.15)],
  /** A toggle group option or a tab chosen: a short square tick. */
  toggle: [square(C6, 0, 24, 0.08)],
  /** A dialog opening: two quick notes, up. */
  open: [triangle(G5, 0, 13, 0.18), triangle(C6, 13, 15, 0.18)],
  /** A dialog closing: the same two notes, down. */
  close: [triangle(C6, 0, 13, 0.18), triangle(G5, 13, 15, 0.18)],
};

/**
 * How every voice is played, by the web's synth and the app's rendered files
 * alike: a linear rise to the voice's level, then an exponential fall to near
 * silence, all through one master level (the loudest voice, 0.6, peaks at
 * about 0.12 of full scale). Every noise voice reads the same burst.
 */
export const ENVELOPE = {
  masterLevel: 0.2,
  attackS: 0.005,
  releaseS: 0.03,
  silent: 0.0001,
  noiseS: 0.25,
} as const;

/** Fixed-seed noise (mulberry32), so every page load and test run cracks the same. */
export function fillNoise(data: Float32Array) {
  let seed = 0x5eed;

  for (let i = 0; i < data.length; i++) {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);

    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    data[i] = (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  }
}

/** How long a sound lasts, in ms: the end of its last voice. */
export function soundLength(name: SoundName): number {
  return Math.max(...SOUNDS[name].map((v) => v.start + v.length));
}
