"use client";

import type { MissedLists } from "@fluency-arcade/core/features/study/missedLists";
import type { WordMixChoice } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import type { ReactNode } from "react";

import type { Account } from "@/features/account/useAccount";
import { singlePlayerCards } from "@/features/single-player/singlePlayerCards";
import {
  type SoloSettings,
  useSoloSettings,
} from "@/features/single-player/soloSettings";
import { useVoices } from "@/features/sound/useVoices";
import { getMinigame, MINIGAMES, minigamesFor } from "@/game/minigames";
import { type AnyMinigame, isRoundMinigame } from "@/game/types";
import { useViewportHeight, viewportVars } from "@/lib/useViewportHeight";

import {
  MenuScreenProvider,
  MenuSignIn,
  useMenuScreen,
} from "../../components/MenuScreen";
import { packVars } from "../../components/packVars";
import { PortalRoot } from "../../components/ui/PortalRoot";
import { Duel } from "../duel/Duel";
import { SoloMenuContext } from "./soloMenu";
import type { SoloPractice } from "./soloView";
import { useSoloView } from "./useSoloView";
import { usesWordMix, useWordsFrom } from "./wordsFrom";

import n from "../../components/nav.module.css";
import styles from "../duel/game.module.css";

/**
 * The screen that starts solo duels: loads the chosen pack
 * and the session, shows `menu` (the Single player area, rendered on the
 * server), and swaps it for the duel or run until MENU brings the menu back.
 * The Wordbook's practice links land here too.
 */
export function SoloScreen(props: {
  /** The account's missed items, read with the page so a practice duel has them before START; null for a guest. */
  missed: MissedLists | null;
  menu: ReactNode;
}) {
  return (
    <MenuScreenProvider>
      <SoloView {...props} />
    </MenuScreenProvider>
  );
}

function SoloView({
  missed,
  menu,
}: {
  missed: MissedLists | null;
  menu: ReactNode;
}) {
  const { pack: shell, content: pack, account, openSignIn } = useMenuScreen();
  // Until the pack's content has loaded, every minigame is taken to have
  // content; Listening and Numbers wait for a voice that speaks the language.
  const voices = useVoices();
  const minigames = singlePlayerCards(
    pack ? minigamesFor(pack) : MINIGAMES,
    voices,
    shell.meta.target.code,
  );
  const settings = useSoloSettings();
  const wordsFrom = useWordsFrom(shell.meta.id, pack, account.user != null);
  // The duel fits the visible height, so a phone keyboard doesn't push it off screen.
  const visible = useViewportHeight();
  const { view, play, toMenu } = useSoloView(pack, settings.direction, missed);
  const { duel } = view;
  const inDuel = duel != null && pack != null;

  return (
    <PortalRoot
      className={inDuel ? styles.page : `${styles.page} ${n.singleScale}`}
      style={{
        ...packVars(shell),
        ...(inDuel ? viewportVars(visible) : {}),
      }}
    >
      {!inDuel ? (
        <SoloMenuContext
          value={{
            minigames,
            settings,
            wordsFrom,
            lastId: view.minigameId,
            play,
          }}
        >
          {menu}
        </SoloMenuContext>
      ) : (
        <SoloGame
          key={duel.run}
          minigame={getMinigame(view.minigameId)}
          pack={pack}
          settings={settings}
          mix={usesWordMix(view.minigameId) ? wordsFrom?.mix : undefined}
          practice={duel.practice}
          account={account}
          onMenu={toMenu}
          onOpenSignIn={openSignIn}
        />
      )}
      <MenuSignIn />
    </PortalRoot>
  );
}

/** One minigame's game: a duel of rounds, or the minigame's own screen (Typing race). */
function SoloGame({
  minigame,
  pack,
  settings,
  mix,
  practice,
  account,
  onMenu,
  onOpenSignIn,
}: {
  minigame: AnyMinigame;
  pack: LanguagePack;
  settings: SoloSettings;
  /** WORDS FROM's word mix, for an account in a game it applies to. */
  mix: WordMixChoice | undefined;
  practice: SoloPractice | undefined;
  account: Account;
  onMenu: () => void;
  onOpenSignIn: () => void;
}) {
  if (!isRoundMinigame(minigame)) {
    return (
      <minigame.Screen
        pack={pack}
        difficulty={settings.difficulty}
        mix={mix}
        account={account}
        onMenu={onMenu}
        onOpenSignIn={onOpenSignIn}
      />
    );
  }

  return (
    <Duel
      pack={pack}
      minigame={minigame}
      direction={practice?.direction ?? settings.direction}
      difficulty={settings.difficulty}
      mix={mix}
      practice={practice?.itemIds ?? null}
      onMenu={onMenu}
      account={account}
      onOpenSignIn={onOpenSignIn}
    />
  );
}
