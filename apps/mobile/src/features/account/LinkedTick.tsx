import { PixelArt } from "@/components/ui/PixelArt";

/** The web's 6 × 5 pixel tick (`LinkedTick`), two points a pixel. */
const TICK_ROWS = ["000001", "000010", "100100", "011000", "001000"] as const;

/** The pixel tick of a LINKED sign-in method and the account menu's DAILY DONE, in `color`. */
export function LinkedTick({ color }: { color: string }) {
  return <PixelArt rows={TICK_ROWS} px={2} color={color} />;
}
