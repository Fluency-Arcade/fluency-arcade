import type { Label } from "@fluency-arcade/core/features/wordbook/itemLabel";
import { type ComponentRef, useRef } from "react";
import type { ScrollView, View } from "react-native";

type ViewNode = ComponentRef<typeof View>;

/** The gap left above a group the list jumps to. */
const ABOVE = 8;

/**
 * A PROGRESS count's jump to its group, the web's `#group-<label>` link: the
 * Wordbook's scroll and its content take `scroll` and `content`, each group's
 * header view takes `groupRef(label)`, and `jump(label)` scrolls that group
 * to the top. A group that isn't showing (none match the filters) stays put.
 * The panel's WORDS / PHRASES switch takes `listRef`, and `toList()` scrolls
 * it to the top, for a count that switches the kind (#1048).
 */
export function useGroupJump() {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const content = useRef<ViewNode>(null);
  const groups = useRef(new Map<Label, ViewNode>());
  const listRef = useRef<ViewNode>(null);

  const groupRef = (label: Label) => (view: ViewNode | null) => {
    if (view) {
      groups.current.set(label, view);
    } else {
      groups.current.delete(label);
    }
  };

  const scrollToView = (view: ViewNode | null | undefined) => {
    if (view && content.current) {
      view.measureLayout(content.current, (_x, y) => {
        scroll.current?.scrollTo({ y: Math.max(0, y - ABOVE) });
      });
    }
  };

  const jump = (label: Label) => scrollToView(groups.current.get(label));
  const toList = () => scrollToView(listRef.current);

  return { scroll, content, groupRef, jump, listRef, toList };
}

export type GroupJump = Pick<
  ReturnType<typeof useGroupJump>,
  "groupRef" | "jump" | "listRef" | "toList"
>;
