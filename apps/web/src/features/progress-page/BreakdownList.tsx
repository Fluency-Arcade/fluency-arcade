"use client";

import { type ReactNode, useState } from "react";

import { Button } from "@/components/ui/Button";

import b from "./breakdown.module.css";

/** One row: its card's contents, and its charts once opened; null while loading or never played, when it doesn't open. */
export type ListRow = {
  id: string;
  head: ReactNode;
  charts: ReactNode;
  /** Never played: a muted card. */
  unplayed: boolean;
};

/**
 * BREAKDOWN's cards (round 73, option B): pressing a card opens it across
 * the whole row with its charts and closes the one open before, by
 * pointer, touch or keyboard alike. The cards and charts come from the
 * server.
 */
export function BreakdownList({ rows }: { rows: readonly ListRow[] }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <ol className={b.cards}>
      {rows.map(({ id, head, charts, unplayed }) => {
        const isOpen = open === id && charts !== null;
        const chartsId = `breakdown-${id}`;

        return (
          <li
            key={id}
            className={`${b.card} ${unplayed ? b.cardUnplayed : ""} ${isOpen ? b.cardOpen : ""}`}
          >
            {charts === null ? (
              <div className={b.head}>{head}</div>
            ) : (
              <Button
                className={b.head}
                aria-expanded={isOpen}
                aria-controls={chartsId}
                onClick={() => {
                  setOpen(isOpen ? null : id);
                }}
              >
                {head}
              </Button>
            )}
            {isOpen && (
              <div id={chartsId} className={b.opened}>
                {charts}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
