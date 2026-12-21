import { useWindowDimensions } from "react-native";

import { TABLET_WIDTH } from "@/theme/theme";

/** Whether the screen is a tablet's (600dp and wider), not a phone's. */
export function useTablet() {
  return useWindowDimensions().width >= TABLET_WIDTH;
}
