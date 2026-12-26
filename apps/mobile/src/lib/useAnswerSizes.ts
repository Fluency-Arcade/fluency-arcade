import { ANSWER_SIZES } from "@/theme/theme";

import { slopRoomOf, tapSlop } from "./tapSlop";
import { useTablet } from "./useTablet";

/**
 * The answer controls' sizes on this screen: a phone's, or a tablet's from
 * 600dp. `slop` is the `hitSlop` that brings a `tap`-sized control's touch
 * area to 48dp on Android (0 elsewhere); a parent that hugs such controls
 * gives it room (`slopRoom`), as a touch area never reaches past its parent.
 */
export function useAnswerSizes() {
  const sizes = useTablet() ? ANSWER_SIZES.tablet : ANSWER_SIZES.phone;
  const slop = tapSlop(sizes.tap);

  return {
    ...sizes,
    slop,
    slopRoom: slopRoomOf(slop),
  };
}
