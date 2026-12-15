import { Pixelify_Sans } from "next/font/google";

/**
 * Pixelify Sans, the font for short game text (titles, buttons, labels).
 * `block`: text waits briefly for the preloaded font instead of drawing in a
 * fallback and swapping (#830).
 */
export const pixel = Pixelify_Sans({
  variable: "--font-pixel",
  subsets: ["latin"],
  display: "block",
});
