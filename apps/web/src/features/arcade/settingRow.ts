import { nextStep } from "@fluency-arcade/core/features/arcade/arcadeGames";

/** One value in a SETTINGS row: its id, its name, and whether it is greyed (doesn't apply now). */
interface SettingOption {
  id: string;
  name: string;
  off: boolean;
}

/**
 * One row of an arcade game's SETTINGS pop-up (#859): every value the
 * setting has, in place, those that don't apply now greyed, so the pop-up
 * never changes as the settings do.
 */
export interface SettingRow {
  options: readonly SettingOption[];
  /** The chosen value's id. */
  value: string;
  /** Nothing applies now (ANSWER IN with SENTENCES): the whole row greyed. */
  grey: boolean;
  /** Chooses a value by its id; a greyed one stays unchosen. */
  pick: (id: string) => void;
  /** The row's number key: the next value that applies, round from the last to the first. */
  step: () => void;
}

/** A row from every value of a setting (WORDS FROM's are numbers, named by id as strings), the ones that apply now (`open`), the chosen one and its setter. */
export function settingRow<T extends string | number>({
  values,
  open,
  value,
  set,
  name,
}: {
  values: readonly T[];
  open: readonly T[];
  value: T;
  set: (value: T) => void;
  name: (value: T) => string;
}): SettingRow {
  return {
    options: values.map((v) => ({
      id: String(v),
      name: name(v),
      off: !open.includes(v),
    })),
    value: String(value),
    grey: open.length === 0,
    pick: (id) => {
      const picked = open.find((v) => String(v) === id);

      if (picked !== undefined) {
        set(picked);
      }
    },
    step: () => {
      if (open.length > 0) {
        set(nextStep(open, value));
      }
    },
  };
}
