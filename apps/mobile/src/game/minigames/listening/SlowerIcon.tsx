import { PixelArt } from "@/components/ui/PixelArt";

/** SLOWER's pixel snail, the web's `SlowerIcon` (board Dn62F), 13 × 11. */
const SNAIL = [
  "0000000000000",
  "0001111110000",
  "0010000001000",
  "0010000001000",
  "0010011001000",
  "0010011001010",
  "0010000001010",
  "0000000000010",
  "1111111111111",
  "1111111111111",
  "0000000000000",
] as const;

export function SlowerIcon({ px, color }: { px: number; color: string }) {
  return <PixelArt rows={SNAIL} px={px} color={color} />;
}
