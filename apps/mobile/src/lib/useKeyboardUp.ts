import { useSyncExternalStore } from "react";
import { Keyboard } from "react-native";

function subscribe(onChange: () => void) {
  const shown = Keyboard.addListener("keyboardDidShow", onChange);
  const hidden = Keyboard.addListener("keyboardDidHide", onChange);

  return () => {
    shown.remove();
    hidden.remove();
  };
}

/** Whether the on-screen keyboard is up, from React Native's own `Keyboard` events. */
export function useKeyboardUp() {
  return useSyncExternalStore(subscribe, () => Keyboard.isVisible());
}
