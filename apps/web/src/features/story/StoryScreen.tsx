import { sceneStates } from "@fluency-arcade/core/features/story/sceneList";
import { sceneWordIds } from "@fluency-arcade/core/features/story/scenes";
import { getTranslations } from "next-intl/server";

import { MenuScreen } from "../../components/MenuScreen";
import { MenuAccountCorner } from "../account/AccountCorner";
import { AreaBar } from "../hub/AreaBar";
import { SceneCard } from "./SceneCard";
import type { StoryData } from "./server/data/story";
import { StoryGuestNotice } from "./StoryGuestNotice";

import s from "./story.module.css";

/**
 * `/story` (board St57BScenes): the pack's scenes in order, each with its
 * chip. A guest sees the notice and every scene after the first locked.
 */
export async function StoryScreen({ story }: { story: StoryData }) {
  const t = await getTranslations();
  const states = sceneStates(story.scenes, story.progress);

  return (
    <MenuScreen>
      <AreaBar screen="story" account={<MenuAccountCorner />} />
      <main className={s.body}>
        {story.progress === null && (
          <StoryGuestNotice scenes={story.scenes.length} />
        )}
        <ul className={s.scenes} aria-label={t("story.scenesLabel")}>
          {story.scenes.map((scene, i) => (
            <li key={scene.id} className={s.sceneItem}>
              <SceneCard
                scene={scene}
                number={i + 1}
                counts={t("story.counts", {
                  lines: scene.lines.length,
                  words: sceneWordIds(scene).length,
                })}
                state={states[i]}
              />
            </li>
          ))}
        </ul>
      </main>
    </MenuScreen>
  );
}
