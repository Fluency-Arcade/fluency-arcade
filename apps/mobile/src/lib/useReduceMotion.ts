import { createContext, use } from "react";

/** The device's Reduce Motion, read once for the app by `ReduceMotionProvider`. */
export const ReduceMotionContext = createContext(false);

/** Whether the device asks for reduced motion: flashes and shakes are left out. */
export function useReduceMotion(): boolean {
  return use(ReduceMotionContext);
}
