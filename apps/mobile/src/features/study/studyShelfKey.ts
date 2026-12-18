/** The study shelf's query key in one pack: `studyShelfQuery`'s, and what a kept game reads again (#883). No imports, so the duel's saves can use it without a cycle. */
export const studyShelfKey = (packId: string) => ["study", packId] as const;
