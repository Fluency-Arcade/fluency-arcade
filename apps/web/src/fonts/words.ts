import { Jua } from "next/font/google";

/**
 * Jua, the words font every pack uses (ADR 0003): self-hosted at build time,
 * with a size-matched fallback so text doesn't move when it loads. Pages
 * reach it through `--font-words` (`fontStack` in `packages/core/src/packs`), which puts
 * the fill font ahead of it and the pack's system fonts after it. A pack that
 * needs another font gets its own declaration here. `block`: a word waits
 * briefly for its Jua file (the preloaded latin one, or the script slice a
 * pack's words need) instead of drawing in a fallback and swapping (#830).
 */
export const words = Jua({
  weight: "400",
  variable: "--font-words-face",
  subsets: ["latin"],
  display: "block",
});
