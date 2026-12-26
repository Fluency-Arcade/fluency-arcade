import type { Locator } from "@playwright/test";

/** Whether this is filled with a colour of the palette, read from the page so no colour is copied here. */
const isFilled = (at: Locator, colour: "--player" | "--accent") =>
  at.evaluate((el, name) => {
    const probe = document.createElement("span");

    probe.style.background = `var(${name})`;
    el.append(probe);

    const wanted = getComputedStyle(probe).backgroundColor;

    probe.remove();

    return getComputedStyle(el).backgroundColor === wanted;
  }, colour);

/** Filled with the player's teal. */
export const isTeal = (at: Locator) => isFilled(at, "--player");

/** Filled with the gold of a main action. */
export const isGold = (at: Locator) => isFilled(at, "--accent");
