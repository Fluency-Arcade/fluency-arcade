import { expect, type Locator } from "@playwright/test";

/**
 * Waits until React has committed `locator`'s element, so a tap or key on
 * it is handled: a static page shows its controls before they work. React
 * puts its fiber on an element while it renders the hydration, which is
 * time-sliced and can take tens of milliseconds to commit on CI; an input in
 * between is lost (a slider's step put back, a link's click dropped). So
 * this asks what React's own event dispatch asks: the element counts once no
 * uncommitted fiber above it is still being placed or hydrated (the
 * Placement and Hydrating flags, which the commit clears), and its tree ends
 * at a root. The fiber's key and flags are React's own, not public (checked
 * on React 19.3): if an upgrade changes them, every test that waits here
 * times out at this line. A test racing a timer that starts at hydration
 * polls at its own `intervals`.
 */
export async function expectHydrated(locator: Locator, intervals?: number[]) {
  await expect
    .poll(
      () =>
        locator.evaluate((el) => {
          type Fiber = {
            alternate: Fiber | null;
            flags: number;
            return: Fiber | null;
            tag: number;
          };
          // React's `Placement | Hydrating`, and its HostRoot's tag.
          const PLACED_OR_HYDRATING = 2 | 4096;
          const HOST_ROOT = 3;
          const key = Object.keys(el).find((k) =>
            k.startsWith("__reactFiber$"),
          );

          if (!key) {
            return false;
          }

          const fiber = (el as unknown as Record<string, Fiber>)[key];
          let mounted: Fiber | null = fiber;
          let node = fiber;

          // A fiber with an alternate has been committed before, and so has everything above it.
          for (let next: Fiber | null = fiber; next && !next.alternate;) {
            node = next;

            if (node.flags & PLACED_OR_HYDRATING) {
              mounted = node.return;
            }

            next = node.return;
          }

          while (node.return) {
            node = node.return;
          }

          return node.tag === HOST_ROOT && mounted === fiber;
        }),
      { intervals },
    )
    .toBe(true);
}
