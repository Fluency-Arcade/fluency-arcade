/**
 * Unit tests for the done lessons a browser keeps (#1299): the stored shape,
 * what a finished lesson adds, and what a topic tile reads from it.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  anyLessonDone,
  doneIn,
  lessonsDoneKey,
  lessonSquares,
  nextLesson,
  parseLessonsDone,
  withLessonDone,
} from "./lessonsDone.ts";

describe("the stored done lessons", () => {
  it("read back what was stored: lesson numbers by topic", () => {
    assert.deepEqual(parseLessonsDone('{"food":[1,2,3],"home":[2]}'), {
      food: [1, 2, 3],
      home: [2],
    });
  });

  it("are none when nothing is stored, or it isn't JSON, or isn't an object", () => {
    for (const raw of [null, "", "not json", "null", "3", '"food"', "[1,2]"]) {
      assert.deepEqual(parseLessonsDone(raw), {}, String(raw));
    }
  });

  it("drop a topic that isn't one, and a topic whose value isn't a list", () => {
    assert.deepEqual(
      parseLessonsDone('{"cars":[1],"food":"1","home":{"0":1},"body":[4]}'),
      { body: [4] },
    );
  });

  it("drop what isn't a lesson number, and keep each number once, in order", () => {
    assert.deepEqual(
      parseLessonsDone('{"food":[3,"2",1,1.5,0,-1,null,3,1e99,2]}'),
      { food: [1, 2, 3] },
    );
  });
});

describe("a finished lesson", () => {
  it("is added to its topic, in order", () => {
    assert.deepEqual(withLessonDone({}, "food", 1), { food: [1] });
    assert.deepEqual(withLessonDone({ food: [1, 4], home: [2] }, "food", 3), {
      food: [1, 3, 4],
      home: [2],
    });
  });

  it("finished again changes nothing", () => {
    const done = { food: [1, 2] };

    assert.deepEqual(withLessonDone(done, "food", 2), done);
  });

  it("survives a round trip through storage", () => {
    const done = withLessonDone(withLessonDone({}, "free-time", 2), "food", 1);

    assert.deepEqual(parseLessonsDone(JSON.stringify(done)), done);
  });
});

describe("a topic's next lesson", () => {
  it("is the first not done", () => {
    assert.equal(nextLesson(undefined, 17), 1);
    assert.equal(nextLesson([1, 2], 17), 3);
    assert.equal(nextLesson([1, 3], 17), 2);
    assert.equal(nextLesson([2, 3], 17), 1);
  });

  it("is the first again once every lesson is done", () => {
    assert.equal(nextLesson([1, 2, 3], 3), 1);
  });

  it("ignores stored numbers past the topic's lessons (its words changed)", () => {
    assert.equal(nextLesson([1, 2, 9], 3), 3);
    assert.equal(doneIn([1, 2, 9], 3), 2);
  });
});

describe("a topic tile's lesson squares", () => {
  it("are all faint but the first, gold, for a new player", () => {
    assert.deepEqual(lessonSquares(undefined, 4), [
      "next",
      "todo",
      "todo",
      "todo",
    ]);
    assert.equal(doneIn(undefined, 4), 0);
  });

  it("show done lessons teal and the next one gold", () => {
    assert.deepEqual(lessonSquares([1, 3], 5), [
      "done",
      "next",
      "done",
      "todo",
      "todo",
    ]);
    assert.equal(doneIn([1, 3], 5), 2);
  });

  it("are all teal, none gold, once every lesson is done", () => {
    assert.deepEqual(lessonSquares([1, 2, 3], 3), ["done", "done", "done"]);
    assert.equal(doneIn([1, 2, 3], 3), 3);
  });
});

describe("the storage key", () => {
  it("is one per pack and names no player, so a guest's squares are still there after signing in", () => {
    assert.equal(lessonsDoneKey("ko-en"), "word-duel:lessons:ko-en");
    assert.notEqual(lessonsDoneKey("ja-en"), lessonsDoneKey("ko-en"));
    assert.equal(lessonsDoneKey.length, 1);
  });
});

describe("whether any lesson is done", () => {
  it("is false with none kept, and with a topic kept empty", () => {
    assert.equal(anyLessonDone({}), false);
    assert.equal(anyLessonDone({ food: [] }), false);
  });

  it("is true once one lesson of any topic is done", () => {
    assert.equal(anyLessonDone({ food: [], travel: [2] }), true);
  });
});
