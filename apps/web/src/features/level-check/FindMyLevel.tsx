"use client";

import { hasMadeUp } from "@fluency-arcade/core/packs/index";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { useMenuScreen } from "../../components/MenuScreen";

import tm from "../../components/title.module.css";

/**
 * FIND MY LEVEL under the difficulty switch (board Lv59Adjust): retakes the
 * level check at `/level` (#769). Accounts only, in a pack with made-up
 * words; nothing for anyone else.
 */
export function FindMyLevel({ packId }: { packId: string }) {
  const t = useTranslations();

  const { account } = useMenuScreen();

  if (!account.user || !hasMadeUp(packId)) {
    return null;
  }

  return (
    <Link href="/level" className={tm.findLevel}>
      {t("levelCheck.findMyLevel")}
      <svg
        className={tm.findLevelArrow}
        viewBox="0 0 4 7"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M0 0h1v1h-1zM1 1h1v1h-1zM2 2h1v1h-1zM3 3h1v1h-1zM2 4h1v1h-1zM1 5h1v1h-1zM0 6h1v1h-1z"
        />
      </svg>
    </Link>
  );
}
