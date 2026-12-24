import { expect, type Locator } from "@playwright/test";

/**
 * Waits until React has committed `locator`'s element, so a tap or key on
 * it is handled. React puts its fiber on an element while it renders the
 * hydration, before the commit, and an input in between is lost. The check
 * is a copy of react-dom's `getNearestMountedFiber` (in Next's vendored
 * `next/dist/compiled/react-dom`, React 19.3), which event dispatch uses:
 * if an upgrade changes it, every test that waits here times out at this
 * line. A test racing a timer that starts at hydration polls at its own
 * `intervals`.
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
