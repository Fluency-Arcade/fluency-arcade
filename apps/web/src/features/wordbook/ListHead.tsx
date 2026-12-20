import { Filters } from "./Filters";
import { KindSwitch } from "./KindSwitch";
import type { WordbookNav } from "./useWordbookNav";

import w from "./wordbook.module.css";

/** The row over the groups (board Wb52List): WORDS / PHRASES (#1047), the search and FILTER. */
export function ListHead({ nav }: { nav: WordbookNav }) {
  return (
    <div className={w.listHead}>
      <KindSwitch nav={nav} />
      <Filters nav={nav} />
    </div>
  );
}
