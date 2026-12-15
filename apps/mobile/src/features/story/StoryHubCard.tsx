import { getPackShell } from "@fluency-arcade/core/packs/index";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Suspense } from "react";
import { useTranslations } from "use-intl";

import { HubCard } from "@/features/hub/HubCard";
import { useSpeaks } from "@/game/minigames/listening/useDeviceVoices";
import { colors } from "@/theme/theme";

import { StoryIcon } from "./StoryGlyphs";
import { scenesQuery, storyQuery } from "./storyQueries";

/** STORY's frame with an empty line, while what it shows is read. */
function StillCard() {
  const t = useTranslations();

  return (
    <HubCard
      icon={<StoryIcon color={colors.rival} detail={colors.ink} />}
      name={t("nav.story")}
      line={null}
      edge={colors.rival}
    />
  );
}

/** The card, once the device's voices are known. */
function StoryCard({ packId }: { packId: string }) {
  const t = useTranslations();
  const router = useRouter();
  const speaks = useSpeaks(getPackShell(packId).meta.target.code);
  const { data: scenes } = useQuery(scenesQuery(packId));
  const { data: story } = useQuery(storyQuery(packId));

  // A pack without story mode, or one no voice on the device speaks: its scenes are spoken.
  if (scenes?.length === 0 || !speaks) {
    return null;
  }

  if (!scenes || !story) {
    return <StillCard />;
  }

  const cleared = scenes.filter((s) => story.cleared[s.id] != null).length;

  return (
    <HubCard
      icon={<StoryIcon color={colors.rival} detail={colors.ink} />}
      name={t("nav.story")}
      line={t("nav.storyLine", { n: cleared, total: scenes.length })}
      edge={colors.rival}
      onPress={() => router.push("/story")}
    />
  );
}

/**
 * STORY, first on the hub (board St57AHub): "2 of 5 scenes cleared". Like
 * the web's, it shows only where a voice on the device speaks the
 * language, as the scenes are spoken. Until that and the account's story
 * are read (or while offline) it is the card's frame with an empty line, so
 * the cards after it don't move when it arrives.
 */
export function StoryHubCard({ packId }: { packId: string }) {
  return (
    <Suspense fallback={<StillCard />}>
      <StoryCard packId={packId} />
    </Suspense>
  );
}
