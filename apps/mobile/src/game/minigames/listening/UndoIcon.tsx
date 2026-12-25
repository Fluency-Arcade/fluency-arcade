import { PixelArt } from "@/components/ui/PixelArt";

/** UNDO's pixel arrow, curling back: the web's `UndoIcon` (#1305), 12 × 10. */
const ARROW = [
  "000000000000",
  "001000000000",
  "011000000000",
  "111111111110",
  "111111111111",
  "011000000011",
  "001000000011",
  "000001111111",
  "000001111111",
  "000000000000",
] as const;

export function UndoIcon({ px, color }: { px: number; color: string }) {
  return <PixelArt rows={ARROW} px={px} color={color} />;
}
