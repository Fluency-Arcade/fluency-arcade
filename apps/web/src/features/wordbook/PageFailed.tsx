"use client";

import { useRouter } from "next/navigation";

import { LoadFailed } from "./Messages";

import w from "./wordbook.module.css";

/** A Wordbook page (the Progress page, a word stats page) didn't load: the Wordbook's load-failed line, whose RETRY renders the page again. */
export function PageFailed() {
  const router = useRouter();

  return (
    <div className={w.panel}>
      <LoadFailed
        onRetry={() => {
          router.refresh();
        }}
      />
    </div>
  );
}
