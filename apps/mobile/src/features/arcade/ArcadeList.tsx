import { loadPack } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Suspense, use } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { AreaHeader } from "@/components/AreaHeader";
import { Screen } from "@/components/Screen";
import { bestQuery } from "@/features/duel/accountSaves";
import { useSpeaks } from "@/game/minigames/listening/useDeviceVoices";
import {
  APP_ARCADE_GAMES,
  type AppArcadeGame,
  arcadeCardOff,
} from "@/game/minigames/mobileMinigames";
import { BORDER, colors, fonts } from "@/theme/theme";

import { ArcadeCard } from "./ArcadeCard";
import { arcadeRoute } from "./arcadeCards";

/**
 * The ARCADE list (#823, round 64 option B, `Ar64BPhone`): one card per
 * game the app has, as equals, each opening its ready screen, where its
 * settings are. Listening and Ticket office without a voice for the
 * language stay, dimmed.
 */
export function ArcadeList({ packId }: { packId: string }) {
  const t = useTranslations();

  return (
    <Screen>
      <AreaHeader title={t("nav.arcade")} strip={colors.accent} />
      <ScrollView
        accessibilityLabel={t("arcadePage.listLabel")}
        style={styles.scroll}
        contentContainerStyle={styles.cards}
      >
        <Suspense
          fallback={APP_ARCADE_GAMES.map((game) => (
            <View key={game} style={styles.fallback} />
          ))}
        >
          <Cards packId={packId} />
        </Suspense>
        <Text style={styles.keys}>{t("arcadePage.keysApp")}</Text>
      </ScrollView>
    </Screen>
  );
}

/** The cards, once the pack's words and the device's voices have arrived: they say what it can play. */
function Cards({ packId }: { packId: string }) {
  const pack = use(loadPack(packId));
  const speaks = useSpeaks(pack.meta.target.code);

  return APP_ARCADE_GAMES.map((game) => (
    <Card
      key={game}
      game={game}
      pack={pack}
      off={arcadeCardOff(game, pack, speaks)}
    />
  ));
}

/** One game's card, with an account's best in this pack. */
function Card({
  game,
  pack,
  off,
}: {
  game: AppArcadeGame;
  pack: LanguagePack;
  off: boolean;
}) {
  const t = useTranslations();
  const router = useRouter();
  const language = pack.meta.target.name;
  // Wordbies' best is kept under its own id, the game's.
  const { data: best } = useQuery(bestQuery(pack.meta.id, game));
  const [name, line] = cardText(t, game, language);

  return (
    <ArcadeCard
      game={game}
      name={name}
      line={line}
      best={best}
      note={off ? t("arcadePage.noVoice", { language }) : null}
      onPress={() => router.push(arcadeRoute(game))}
    />
  );
}

/** A card's name and line: the web's for Wordbies and Ticket office, the app's own plain Typing race and Listening. */
function cardText(
  t: ReturnType<typeof useTranslations<never>>,
  game: AppArcadeGame,
  language: string,
): [name: string, line: string] {
  switch (game) {
    case "wordbies":
      return [t("wordbies.name"), t("arcadePage.lines.wordbies")];
    case "typing-race":
      return [
        t("race.appName"),
        t("minigameInfo.typing-race.description", { language }),
      ];
    case "listening":
      // The phone's Listening still picks from four.
      return [
        t("listening.appName"),
        t("listening.pickDescription", { language }),
      ];
    case "numbers":
      return [t("modes.numbers"), t("arcadePage.lines.numbers")];
  }
}

const styles = StyleSheet.create({
  // Clear of the title strip's shadow.
  scroll: { marginTop: 12 },
  cards: { gap: 18, paddingTop: 14, paddingRight: 8, paddingBottom: 20 },
  fallback: {
    height: 290,
    backgroundColor: colors.tile,
    borderWidth: BORDER,
    borderColor: colors.muted,
  },
  keys: {
    fontFamily: fonts.words,
    fontSize: 14,
    lineHeight: 20,
    color: colors.line,
    textAlign: "center",
  },
});
