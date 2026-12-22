import { WORDBOOK } from "@fluency-arcade/core/config/game";
import {
  BOOK_KINDS,
  type BookKind,
  kindWith,
} from "@fluency-arcade/core/features/wordbook/bookKinds";
import { FIRST_SHOWN } from "@fluency-arcade/core/features/wordbook/shownGroups";
import type { Shown } from "@fluency-arcade/core/features/wordbook/wordbook";
import {
  NO_FILTERS,
  type WordbookFilters,
} from "@fluency-arcade/core/features/wordbook/wordbookFilter";
import { useRouter } from "expo-router";
import { Suspense, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { Screen } from "@/components/Screen";
import { PixelButton } from "@/components/ui/PixelButton";
import { goBack } from "@/lib/goBack";

import { Book } from "./Book";
import { useGroupJump } from "./useGroupJump";
import { WordbookSkeleton } from "./WordbookSkeleton";
import { wordbookStyles } from "./wordbookStyles";

/** What the list shows: how many rows each label's group shows, which kind of item (WORDS or PHRASES), and the search and filters. */
export type WordbookPlace = {
  shown: Shown;
  kind: BookKind;
  filters: WordbookFilters;
};

/** Each visit starts at WORDS with each group's first rows and nothing filtered: the app doesn't remember filters. */
const START: WordbookPlace = {
  shown: FIRST_SHOWN,
  kind: BOOK_KINDS[0],
  filters: NO_FILTERS,
};

/**
 * The Wordbook (round 52, option A's app board): BACK and the title strip,
 * then FOCUS TODAY, PROGRESS and the white panel with the search, FILTER and
 * the items of the chosen kind (WORDS or PHRASES) grouped by label, all in
 * one scroll. Until the pack's words and the account's Wordbook are here, a
 * skeleton in that layout. Changing the kind, the search or a filter shows
 * each group's first rows again; a topic lists WORDS, as only words carry
 * topics. A PROGRESS count scrolls to its group.
 */
export function Wordbook({ packId }: { packId: string }) {
  const t = useTranslations();
  const router = useRouter();
  const [place, setPlace] = useState(START);
  const { scroll, content, groupRef, jump } = useGroupJump();

  return (
    <Screen>
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled">
        <View ref={content} style={wordbookStyles.page}>
          <View style={wordbookStyles.bar}>
            <PixelButton
              variant="quiet"
              label="<"
              accessibilityLabel={t("nav.backAria")}
              onPress={() => goBack(router, "/")}
              style={wordbookStyles.back}
            />
          </View>
          <Text accessibilityRole="header" style={wordbookStyles.title}>
            {t("wordbook.title")}
          </Text>
          <Suspense fallback={<WordbookSkeleton />}>
            <Book
              packId={packId}
              place={place}
              jump={{ groupRef, jump }}
              onFilters={(filters) =>
                setPlace({
                  shown: FIRST_SHOWN,
                  kind: kindWith(place.kind, filters),
                  filters,
                })
              }
              onKind={(kind) => {
                if (kind !== place.kind) {
                  setPlace({ ...place, shown: FIRST_SHOWN, kind });
                }
              }}
              onMore={(label) =>
                setPlace({
                  ...place,
                  shown: {
                    ...place.shown,
                    [label]: place.shown[label] + WORDBOOK.groupMore,
                  },
                })
              }
            />
          </Suspense>
        </View>
      </ScrollView>
    </Screen>
  );
}
