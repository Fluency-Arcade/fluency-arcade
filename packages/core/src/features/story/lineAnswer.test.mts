/**
 * Unit tests for what a typed story line and a heard sentence leave out
 * before they are matched.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { withoutSpacing, withoutUnheard } from "./lineAnswer.ts";

describe("withoutSpacing", () => {
  it("leaves out spaces and full stops, the ideographic one too", () => {
    assert.equal(withoutSpacing("Hay un árbol."), "Hayunárbol");
    assert.equal(withoutSpacing("猫が寝ています。"), "猫が寝ています");
    assert.equal(withoutSpacing("¿Qué es?"), "¿Quées?");
  });
});

describe("withoutUnheard", () => {
  it("leaves out spaces, full stops and the punctuation you can't hear", () => {
    assert.equal(withoutUnheard("¿Dónde está la llave?"), "Dóndeestálallave");
    assert.equal(withoutUnheard("这是什么？"), "这是什么");
    assert.equal(
      withoutUnheard("Quiero un café, por favor."),
      "Quierouncaféporfavor",
    );
    assert.equal(withoutUnheard('¡Hola! «Sí»; “no”: "ya"…'), "HolaSínoya");
    assert.equal(withoutUnheard("你好，我、你；他：她！"), "你好我你他她");
  });

  it("keeps apostrophes and hyphens, which are spelling", () => {
    assert.equal(withoutUnheard("J'aime le thé."), "J'aimelethé");
    assert.equal(withoutUnheard("Qu'est-ce que c'est ?"), "Qu'est-cequec'est");
  });
});
