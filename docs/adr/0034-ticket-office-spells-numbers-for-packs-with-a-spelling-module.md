# Ticket office spells numbers for packs with a spelling module

#878, 2026-12-16. Amends ADR 0029's "nothing hand-written". Ticket office was meant to test numbers, but heard only it tested listening (Matt). Showing the browser's own text (오후 3:45, ₩32,500) would give the digits away, and `Intl` has no spell-out, so a pack can now carry its own **number spelling**: a module that writes each **number prompt** out in words.

**The rules.** A spelling module is plain string code in the pack's folder (`packages/core/src/packs/<id>/numberWords.ts`), registered on the pack's entry in `packages/core/src/packs/index.ts` (`numberSpeller`), so game code still names no language (ADR 0001). It spells from the prompt's fields (hour, minute, month, day, the amount, the sum's numbers with the pack's word, the count with its word and counter), never by parsing `Intl` text, and uses no `Intl`, so it runs on Hermes. `spellPrompt` in `packages/core/src/game/minigames/numbers/spelling.ts` hands the module the prompt with the sum's word and the count's word looked up. A round dealt from a spelled prompt is `written`: its prompt is the spelled text, the device voice says that text, so what is heard matches what is shown, and a time's boxes show the clock the module spells (Korean's is 12-hour). The answers are unchanged: digits, a time on either clock.

**Korean** is the first (#878): native hours (세 시) and counts in the form before a counter (한, 두, 스무, 스물한 개), Sino-Korean minutes, dates, sums and prices, 유월 and 시월, no 일 before 십, 백, 천 or 만 (천 원, 만 원), prices spaced by 만 units (삼만 이천오백 원). Unit tests list native-checked examples of every kind and the edge numbers.

**Spanish** is next (#880): 12-hour times as Spanish says them, la una, las tres y cuarenta y cinco, y cuarto, y media and en punto, then the part of day (de la madrugada 1:00–5:59, de la mañana, del mediodía 12:00–12:59, de la tarde 13:00–20:59, de la noche 21:00–0:59), with no menos forms, which would change the hour said; dates el catorce de diciembre, with uno for the first (el uno de enero); un, veintiún and treinta y un before euros (un euro, veintiún euros, cien euros). Unit tests list examples of every kind and the edge numbers.

**On screen.** For a written round Ticket office's speech bubble shows the text from the start of the round, over REPLAY and SLOWER, and beside SLOWER when the scene is too short; once the round is over it shows the same text, green or red. No chip turns it off: the ready screen already has too many options (#859). A pack without a module is heard only, as before; French, Polish, Japanese and Chinese follow, one PR each (#988–#991).

## Considered options

- **Show the browser's formatted text.** Rejected (Matt): digits in 오후 3:45 or ₩32,500 give the answer away.
- **Spell by parsing the browser's text.** Rejected: the text differs by browser and engine, and core can't use `Intl` on Hermes; the prompt's fields are exact.
- **Number words in each pack's JSON.** Still rejected (ADR 0029): Korean needs rules (native or Sino by kind, 만 units, the counter forms), not a word list.
- **A SHOW chip to turn the text on or off.** Rejected for now (bot, #878): the test is meant to be about numbers, and the ready screen has enough options.
