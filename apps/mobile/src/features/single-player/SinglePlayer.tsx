import { DIFFICULTIES } from "@fluency-arcade/core/config/game";
import { getPackShell, loadPack } from "@fluency-arcade/core/packs/index";
import { useRouter } from "expo-router";
import { Suspense, use } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { AreaHeader } from "@/components/AreaHeader";
import { Screen } from "@/components/Screen";
import { ToggleRow } from "@/components/ui/ToggleRow";
import { useSettings } from "@/features/settings/SettingsProvider";
import { useSpeaks } from "@/game/minigames/listening/useDeviceVoices";
import {
  SINGLE_PLAYER_GAMES,
  singlePlayerGamesFor,
} from "@/game/minigames/mobileMinigames";
import { colors, fonts } from "@/theme/theme";

import { DirectionSwitch } from "./DirectionSwitch";
import { MinigameCard, MinigameCardFallback } from "./MinigameCard";

/**
 * The minigames area: BACK to the Single player doors page, the sound button and the area's
 * title strip, the
 * difficulty switch and Word Strike's direction switch, then a card for
 * each of Typing race and Listening the pack can play. It starts no duel
 * itself.
 */
export function SinglePlayer({ packId }: { packId: string }) {
  const t = useTranslations();
  const { difficulty, direction, setDifficulty, setDirection } = useSettings();

  return (
    <Screen>
      <AreaHeader
        title={t("nav.single")}
        strip={colors.accent}
        back="/single-player"
      />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.setting}>
          <Text style={styles.settingLabel}>
            {t("difficulty.label").toUpperCase()}
          </Text>
          <ToggleRow
            label={t("difficulty.label")}
            options={DIFFICULTIES.map((d) => ({
              value: d,
              label: t(`difficulty.names.${d}`),
            }))}
            value={difficulty}
            onChange={setDifficulty}
          />
        </View>
        <View style={styles.setting}>
          <Text style={styles.settingLabel}>
            {t("modes.word-strike").toUpperCase()}
          </Text>
          <DirectionSwitch
            pack={getPackShell(packId)}
            value={direction}
            onChange={setDirection}
          />
        </View>
        <Suspense
          fallback={
            <>
              {SINGLE_PLAYER_GAMES.map((id) => (
                <MinigameCardFallback key={id} />
              ))}
            </>
          }
        >
          <MinigameCards packId={packId} />
        </Suspense>
      </ScrollView>
    </Screen>
  );
}

/** The pack's cards; waits for its words and the device's voices, which say what it can play. */
function MinigameCards({ packId }: { packId: string }) {
  const router = useRouter();
  const pack = use(loadPack(packId));
  const speaks = useSpeaks(pack.meta.target.code);

  return (
    <>
      {singlePlayerGamesFor(pack, speaks).map((id) => (
        <MinigameCard
          key={id}
          id={id}
          language={pack.meta.target.name}
          onPlay={() =>
            router.push({
              pathname: "/play/[minigame]",
              params: { minigame: id },
            })
          }
        />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  // Clear of the title strip's shadow, so a card scrolls away under a gap.
  scroll: { marginTop: 12 },
  content: { gap: 22, paddingTop: 14, paddingRight: 8, paddingBottom: 16 },
  setting: { gap: 8 },
  settingLabel: {
    fontFamily: fonts.pixelBold,
    fontSize: 14,
    letterSpacing: 2,
    color: colors.line,
  },
});
