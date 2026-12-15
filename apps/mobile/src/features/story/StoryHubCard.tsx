import { getPackShell } from "@fluency-arcade/core/packs/index";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Suspense } from "react";
import { useTranslations } from "use-intl";

import { HubCard } from "@/features/hub/HubCard";
import { useSpeaks } from "@/game/minigames/listening/useDeviceVoices";
import { colors } from "@/theme/theme";

import { StoryIcon } from "./StoryGlyphs";
import { scenesQuery } from "./storyQueries";

/** STORY's frame, kept from screen readers while what it needs is read. */
function StillCard() {
  const t = useTranslations();

  return (
    <HubCard
      icon={<StoryIcon color={colors.rival} detail={colors.ink} />}
      name={t("nav.story")}
      edge={colors.rival}
      still
    />
  );
}

/** The card, once the device's voices are known. */
function StoryCard({ packId }: { packId: string }) {
  const t = useTranslations();
  const router = useRouter();
  const speaks = useSpeaks(getPackShell(packId).meta.target.code);
  const { data: scenes } = useQuery(scenesQuery(packId));

  // A pack without story mode, or one no voice on the device speaks: its scenes are spoken.
  if (scenes?.length === 0 || !speaks) {
    return null;
  }

  if (!scenes) {
    return <StillCard />;
  }

  return (
    <HubCard
      icon={<StoryIcon color={colors.rival} detail={colors.ink} />}
      name={t("nav.story")}
      edge={colors.rival}
      onPress={() => router.push("/story")}
    />
  );
}

/**
 * STORY, first on the hub (board St57AHub). Like the web's, it shows only
 * where a voice on the device speaks the language, as the scenes are
 * spoken. Until that and the pack's scenes are read (or while offline) it is
 * the card's still frame, so the cards after it don't move when it arrives.
 */
export function StoryHubCard({ packId }: { packId: string }) {
  return (
    <Suspense fallback={<StillCard />}>
      <StoryCard packId={packId} />
    </Suspense>
  );
}
