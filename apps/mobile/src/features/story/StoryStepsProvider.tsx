import { createContext, type ReactNode, use, useState } from "react";

/** A scene's steps that show a tick once opened: LISTEN and WORDS. */
type SceneStep = "listen" | "words";

interface StorySteps {
  /** Whether the scene's step was opened since the app opened. */
  seen: (sceneId: string, step: SceneStep) => boolean;
  /** Marks the scene's step as opened. */
  mark: (sceneId: string, step: SceneStep) => void;
}

const StoryStepsContext = createContext<StorySteps | null>(null);

/**
 * The scene steps opened while the app runs (#594: nothing about them is
 * kept, as the web keeps them for a browser session): a tick on LISTEN and
 * WORDS on the scene's page.
 */
export function StoryStepsProvider({ children }: { children: ReactNode }) {
  // "scene:step" for each step opened.
  const [opened, setOpened] = useState<readonly string[]>([]);

  return (
    <StoryStepsContext
      value={{
        seen: (sceneId, step) => opened.includes(`${sceneId}:${step}`),
        mark: (sceneId, step) =>
          setOpened((o) =>
            o.includes(`${sceneId}:${step}`) ? o : [...o, `${sceneId}:${step}`],
          ),
      }}
    >
      {children}
    </StoryStepsContext>
  );
}

export function useStorySteps(): StorySteps {
  const steps = use(StoryStepsContext);

  if (!steps) {
    throw new Error("useStorySteps needs a StoryStepsProvider above it");
  }

  return steps;
}
