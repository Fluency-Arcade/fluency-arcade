import type { Locator } from "@playwright/test";

/** Whether this is filled with the player's teal (`--player`), read from the page so no colour is copied here. */
export const isTeal = (at: Locator) =>
  at.evaluate((el) => {
    const probe = document.createElement("span");

    probe.style.background = "var(--player)";
    el.append(probe);

    const teal = getComputedStyle(probe).backgroundColor;

    probe.remove();

    return getComputedStyle(el).backgroundColor === teal;
  });
