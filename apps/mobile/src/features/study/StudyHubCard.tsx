import { useRouter } from "expo-router";
import { useTranslations } from "use-intl";

import { HubCard } from "@/features/hub/HubCard";
import { BookArt } from "@/features/wordbook/BookArt";
import { colors } from "@/theme/theme";

/** The hub's STUDY card, the last one, as on the web: it opens the study hub (#1220), whose LESSONS opens word lessons, PRACTISE study mode and WORDBOOK the Wordbook. */
export function StudyHubCard() {
  const t = useTranslations();
  const router = useRouter();

  return (
    <HubCard
      icon={<BookArt px={6} color={colors.player} />}
      name={t("nav.study")}
      edge={colors.player}
      onPress={() => router.push("/study")}
    />
  );
}
