/** A change chip (round 73, option B): ▲ or ▼ and the size of the change, green when it is good and red when it is bad. */
export type ChangeChip = {
  dir: "up" | "down" | "flat";
  tone: "good" | "bad" | "flat";
  /** The size of the change, without its sign. */
  n: number;
};

/** The chip for change `n`; `lowerIsBetter` for SPEED and TOO SLOW, where going down is good. */
export function changeChip(n: number, lowerIsBetter: boolean): ChangeChip {
  if (n === 0) {
    return { dir: "flat", tone: "flat", n: 0 };
  }

  return {
    dir: n > 0 ? "up" : "down",
    tone: n > 0 !== lowerIsBetter ? "good" : "bad",
    n: Math.abs(n),
  };
}
