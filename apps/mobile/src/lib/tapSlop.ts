import { Platform } from "react-native";

/** An Android tap target's least size; an iPhone's is 44pt. */
const ANDROID_TAP = 48;

/** The `hitSlop` that brings a control `size` high to Android's 48dp (0 elsewhere). */
export const tapSlop = (size: number) =>
  Platform.OS === "android" ? (ANDROID_TAP - size) / 2 : 0;

/** For a parent that hugs such controls: as big as before, with the slop's room inside its edges, as a touch area never reaches past its parent. */
export const slopRoomOf = (slop: number) => ({ margin: -slop, padding: slop });

/** A 44dp control's slop, and its parent's room. */
export const SLOP_44 = tapSlop(44);
export const SLOP_44_ROOM = slopRoomOf(SLOP_44);
