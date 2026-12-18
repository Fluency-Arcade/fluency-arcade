import { Filters } from "./Filters";
import type { WordbookNav } from "./useWordbookNav";

import w from "./wordbook.module.css";

/** The row over the groups (board Wb52List): the search and FILTER. */
export function ListHead({ nav }: { nav: WordbookNav }) {
  return (
    <div className={w.listHead}>
      <Filters nav={nav} />
    </div>
  );
}
