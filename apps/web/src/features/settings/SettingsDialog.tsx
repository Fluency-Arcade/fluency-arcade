import { modeName } from "@fluency-arcade/core/game/modeName";
import type { LanguagePack, PackShell } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import type { SoloSettings } from "@/features/single-player/soloSettings";
import type { AnyMinigame } from "@/game/types";

import { Dialog } from "../../components/ui/Dialog";
import { MinigameSettings } from "../single-player/MinigameSettings";

import tm from "../../components/title.module.css";

/** The phone and tablet settings dialog: the active card's settings and how-to panel. */
export function SettingsDialog({
  pack,
  content,
  card,
  settings,
  onClose,
}: {
  pack: PackShell;
  content: LanguagePack | null;
  card: AnyMinigame;
  settings: SoloSettings;
  onClose: () => void;
}) {
  const t = useTranslations();

  return (
    <Dialog
      title={modeName(t, card.id).toUpperCase()}
      closeLabel={t("title.close")}
      onClose={onClose}
      className={tm.settingsDialogFrame}
    >
      <MinigameSettings
        pack={pack}
        content={content}
        minigame={card}
        settings={settings}
        place="dialog"
      />
    </Dialog>
  );
}
