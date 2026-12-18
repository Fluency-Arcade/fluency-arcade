/**
 * Unit tests for the sound bank: every sound is well formed, each duel sound
 * ends before the duel moves on, so sounds never run into each other, and the
 * UI sounds stay shorter and quieter than every duel sound. Avalanche run's
 * sounds end before what they mark moves on, and its frequent ones stay short
 * and quiet. Wordbies' sounds end before what they mark comes again, its
 * frequent ones no louder than `right`, and its combo's coins climb.
 * Dance-off's and Ticket office's sounds end before what they mark comes
 * again, the printer's tick is as quiet as a UI sound, and PAID's coins climb
 * with the combo as `right`'s do.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  AVALANCHE,
  FUSE,
  FUSE_SEGMENTS,
  RULES,
  WORDBIES,
} from "../../config/game.ts";
import { waveOf } from "../wordbies/wordbiesWaves.ts";
import { COMBO_SEMITONES } from "./comboPitch.ts";
import {
  ARCADE_DUEL_SOUND_NAMES,
  AVALANCHE_SOUND_NAMES,
  DUEL_SOUND_NAMES,
  fillNoise,
  PAID_STEPS,
  RIGHT_STEPS,
  SOUND_NAMES,
  soundLength,
  type SoundName,
  SOUNDS,
  UI_SOUND_NAMES,
  type UiSoundName,
  WORD_RIGHT_STEPS,
  WORDBIES_SOUND_NAMES,
} from "./soundBank.ts";

type DuelSoundName = (typeof DUEL_SOUND_NAMES)[number];
type AvalancheSoundName = (typeof AVALANCHE_SOUND_NAMES)[number];
type WordbiesSoundName = (typeof WORDBIES_SOUND_NAMES)[number];
type ArcadeDuelSoundName = (typeof ARCADE_DUEL_SOUND_NAMES)[number];

/** The pause after each duel sound's event: the sound must end inside it. */
const LIMITS: Record<DuelSoundName, number> = {
  count: RULES.countdownBeatMs,
  go: RULES.countdownGoMs,
  right: RULES.hitPauseMs,
  comeback: RULES.hitPauseMs,
  stageClear: RULES.stageClearMs,
  heartBreak: RULES.revealMs,
  // One segment of the shortest fuse any duel can burn.
  tick: Math.min(...Object.values(FUSE).map((f) => f.floorMs)) / FUSE_SEGMENTS,
  win: 1_000,
  lose: 1_000,
  dailyDone: 1_000,
};

/** The next word at the fastest a player types, 200 WPM. */
const NEXT_WORD_MS = 300;

/** How long each of Avalanche run's sounds may last: until what it marks can come again. */
const AVALANCHE_LIMITS: Record<AvalancheSoundName, number> = {
  whoosh: RULES.countdownGoMs,
  wordRight1: NEXT_WORD_MS,
  wordRight2: NEXT_WORD_MS,
  wordRight3: NEXT_WORD_MS,
  wordRight4: NEXT_WORD_MS,
  wordRight5: NEXT_WORD_MS,
  slip: NEXT_WORD_MS,
  streak: NEXT_WORD_MS,
  steeper: AVALANCHE.checkpointEveryMs,
  rumble: AVALANCHE.rumbleEveryMs,
  caught: AVALANCHE.tumbleMs,
};

/** The last share of the shortest walk any Wordbie takes: from close to Stik to reaching him. */
const CLOSE_MS = waveOf(99, "hard", "pick").walkMs * (1 - WORDBIES.dangerFrom);

/** How long each of Wordbies' sounds may last: until what it marks can come again. */
const WORDBIES_LIMITS: Record<WordbiesSoundName, number> = {
  rightX2: RULES.hitPauseMs,
  rightX3: RULES.hitPauseMs,
  rightX4: RULES.hitPauseMs,
  rightLate: RULES.hitPauseMs,
  miss: WORDBIES.stunMs,
  groan: CLOSE_MS,
};

/** How long each of Dance-off's and Ticket office's sounds may last: until what it marks can come again. */
const ARCADE_DUEL_LIMITS: Record<ArcadeDuelSoundName, number> = {
  scratch: RULES.revealMs,
  ding: RULES.hitPauseMs,
  printTick: 40,
  paid: RULES.hitPauseMs,
  paidX2: RULES.hitPauseMs,
  paidX3: RULES.hitPauseMs,
  paidX4: RULES.hitPauseMs,
  voided: RULES.revealMs,
  rushHour: RULES.stageClearMs,
};

/** The longest each UI sound may last: one note, or a two-note blip. */
const UI_LIMITS: Record<UiSoundName, number> = {
  click: 40,
  toggle: 40,
  open: 80,
  close: 80,
};
const UI_MAX_LEVEL = 0.2;

const levels = (names: readonly SoundName[]) =>
  names.flatMap((n) => SOUNDS[n].map((v) => v.level));
const quietestDuelVoice = Math.min(...levels(DUEL_SOUND_NAMES));
const shortestDuelSound = Math.min(...DUEL_SOUND_NAMES.map(soundLength));

describe("SOUNDS", () => {
  for (const name of SOUND_NAMES) {
    it(`${name} has well-formed voices`, () => {
      const voices = SOUNDS[name];

      assert.ok(voices.length > 0);

      for (const v of voices) {
        assert.ok(["square", "triangle", "noise"].includes(v.wave));

        if (v.wave !== "noise") {
          assert.ok(v.freq > 0);

          if (v.slideTo != null) {
            assert.ok(v.slideTo > 0);
          }
        }

        assert.ok(v.start >= 0);
        assert.ok(v.length > 0);
        assert.ok(v.level > 0 && v.level <= 1);
      }
    });
  }

  for (const name of DUEL_SOUND_NAMES) {
    it(`${name} ends before the duel moves on (${soundLength(name)} < ${LIMITS[name]} ms)`, () => {
      assert.ok(soundLength(name) < LIMITS[name]);
    });
  }

  for (const name of AVALANCHE_SOUND_NAMES) {
    it(`${name} ends before what it marks comes again (${soundLength(name)} < ${AVALANCHE_LIMITS[name]} ms)`, () => {
      assert.ok(soundLength(name) < AVALANCHE_LIMITS[name]);
    });
  }

  for (const name of WORD_RIGHT_STEPS) {
    it(`${name}, heard every word, is shorter and quieter than right`, () => {
      assert.ok(soundLength(name) < soundLength("right"));
      assert.ok(Math.max(...levels([name])) < Math.min(...levels(["right"])));
    });
  }

  for (const name of WORDBIES_SOUND_NAMES) {
    it(`${name} ends before what it marks comes again (${soundLength(name)} < ${WORDBIES_LIMITS[name]} ms)`, () => {
      assert.ok(soundLength(name) < WORDBIES_LIMITS[name]);
    });
  }

  for (const name of ["rightLate", "miss"] as const) {
    it(`${name}, heard on any answer, is no longer or louder than right`, () => {
      assert.ok(soundLength(name) <= soundLength("right"));
      assert.ok(Math.max(...levels([name])) < Math.min(...levels(["right"])));
    });
  }

  const pitch = (n: SoundName) => {
    const v = SOUNDS[n].at(0);

    return v && v.wave !== "noise" ? v.freq : 0;
  };

  it("each step of a word's blip is higher than the one before", () => {
    const pitches = WORD_RIGHT_STEPS.map(pitch);

    assert.equal(new Set(pitches).size, pitches.length);
    assert.deepEqual(
      pitches,
      pitches.toSorted((a, b) => a - b),
    );
  });

  it("each knockout of a combo plays a higher coin than the one before", () => {
    const pitches = RIGHT_STEPS.map(pitch);

    assert.equal(RIGHT_STEPS[0], "right");
    assert.deepEqual(
      pitches,
      pitches.toSorted((a, b) => a - b),
    );
    assert.equal(new Set(pitches).size, pitches.length);
  });

  for (const name of RIGHT_STEPS) {
    it(`${name} is right's coin, as long and as loud`, () => {
      assert.equal(soundLength(name), soundLength("right"));
      assert.deepEqual(levels([name]), levels(["right"]));
    });
  }

  for (const name of ARCADE_DUEL_SOUND_NAMES) {
    it(`${name} ends before what it marks comes again (${soundLength(name)} < ${ARCADE_DUEL_LIMITS[name]} ms)`, () => {
      assert.ok(soundLength(name) < ARCADE_DUEL_LIMITS[name]);
    });
  }

  it("printTick, heard every digit, is as short and quiet as a UI sound", () => {
    assert.ok(soundLength("printTick") < shortestDuelSound);
    assert.ok(Math.max(...levels(["printTick"])) <= UI_MAX_LEVEL);
  });

  it("each step of a combo is the next of its pitches", () => {
    assert.equal(RIGHT_STEPS.length, COMBO_SEMITONES.length);
    assert.equal(PAID_STEPS.length, COMBO_SEMITONES.length);

    for (const steps of [RIGHT_STEPS, PAID_STEPS]) {
      const coin = steps.map((n) =>
        SOUNDS[n].flatMap((v) => (v.wave === "square" ? [v.freq] : [])),
      );

      COMBO_SEMITONES.forEach((semitones, i) => {
        coin[i]?.forEach((freq, j) => {
          assert.ok(
            Math.abs(freq - (coin[0]?.[j] ?? 0) * 2 ** (semitones / 12)) < 0.01,
          );
        });
      });
    }
  });

  it("PAID is the stamp, then right's coin", () => {
    const coin = SOUNDS.paid.filter((v) => v.wave === "square");

    assert.deepEqual(
      coin.map((v) => v.wave === "square" && v.freq),
      SOUNDS.right.map((v) => v.wave === "square" && v.freq),
    );
    assert.ok(Math.min(...coin.map((v) => v.start)) > 0);
  });

  for (const name of UI_SOUND_NAMES) {
    it(`${name} lasts at most ${UI_LIMITS[name]} ms, shorter than every duel sound`, () => {
      assert.ok(soundLength(name) <= UI_LIMITS[name]);
      assert.ok(soundLength(name) < shortestDuelSound);
    });

    it(`${name} is at most ${UI_MAX_LEVEL} and quieter than the quietest duel voice`, () => {
      for (const level of levels([name])) {
        assert.ok(level <= UI_MAX_LEVEL);
        assert.ok(level < quietestDuelVoice);
      }
    });
  }

  it("the quietest duel voice is 0.4, so UI sounds are at most half of it", () => {
    assert.equal(quietestDuelVoice, 0.4);
  });
});

describe("fillNoise", () => {
  it("fills the same burst every time, inside full scale", () => {
    const a = new Float32Array(500);
    const b = new Float32Array(500);

    fillNoise(a);
    fillNoise(b);

    assert.deepEqual(a, b);
    assert.ok(a.every((x) => x >= -1 && x <= 1));
    assert.ok(new Set(a).size > 400);
  });
});
