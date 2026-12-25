import { Platform } from "react-native";

import { ANSWER_SIZES } from "@/theme/theme";

import { useTablet } from "./useTablet";

/** An Android tap target's least size; an iPhone's is 44pt. */
const ANDROID_TAP = 48;

/**
 * The answer controls' sizes on this screen: a phone's, or a tablet's from
 * 600dp. `slop` is the `hitSlop` that brings a `tap`-sized control's touch
 * area to 48dp on Android (0 elsewhere); a parent that hugs such controls
 * gives it room (`slopRoom`), as a touch area never reaches past its parent.
 */
export function useAnswerSizes() {
  const sizes = useTablet() ? ANSWER_SIZES.tablet : ANSWER_SIZES.phone;
  const slop = Platform.OS === "android" ? (ANDROID_TAP - sizes.tap) / 2 : 0;

  return {
    ...sizes,
    slop,
    // As big as before, with the slop's room inside its edges.
    slopRoom: { margin: -slop, padding: slop },
  };
}
