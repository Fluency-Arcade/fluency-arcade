import type { ComponentProps } from "react";

import u from "./ui.module.css";

/**
 * A native `<select>` in the toggles' look: one box, the chosen value gold,
 * with a pixel caret. Its wrapper draws the focus corners.
 */
export function Select(props: ComponentProps<"select">) {
  return (
    <span data-focus-field className={u.select}>
      <select className={u.selectBox} {...props} />
    </span>
  );
}
