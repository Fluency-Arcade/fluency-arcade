"use client";

import { use } from "react";

import { useMenuScreen } from "../../components/MenuScreen";
import { MinigameCards } from "./MinigameCards";
import { SoloMenuContext } from "./soloMenu";

/** The Single player area's minigame cards, with their settings and how-to panel. Only inside a `SoloScreen`'s menu. */
export function SoloMenuCards() {
  const { pack, content } = useMenuScreen();
  const menu = use(SoloMenuContext);

  if (!menu) {
    throw new Error("SoloMenuCards needs a SoloScreen");
  }

  const { minigames, settings, lastId, play } = menu;

  return (
    // Keyed by the last minigame too, so a hub tip that opens a card starts the cards there.
    <MinigameCards
      key={`${pack.meta.id}:${lastId}`}
      pack={pack}
      content={content}
      cards={minigames}
      initialId={lastId}
      settings={settings}
      onPlay={play}
    />
  );
}
