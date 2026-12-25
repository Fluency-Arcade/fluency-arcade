import { ANSWER_SIZES } from "@/theme/theme";

import { useTablet } from "./useTablet";

/** The answer controls' sizes on this screen: a phone's, or a tablet's from 600dp. */
export function useAnswerSizes() {
  return useTablet() ? ANSWER_SIZES.tablet : ANSWER_SIZES.phone;
}
