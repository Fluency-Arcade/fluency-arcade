import { queryOptions } from "@tanstack/react-query";

import { authClient } from "./authClient";

/** One sign-in method linked to the account: Better Auth's account row. */
type LinkedAccount = { id: string; providerId: string };

/**
 * The account's linked sign-in methods, through Better Auth's own
 * `listAccounts`, as the account page's SIGN-IN METHODS reads them. Read
 * again after a LINK or UNLINK.
 */
export const accountsQuery = queryOptions({
  queryKey: ["accounts"],
  queryFn: async (): Promise<LinkedAccount[]> => {
    const { data, error } = await authClient.listAccounts();

    if (error) {
      throw new Error(error.message ?? "listAccounts");
    }

    return data.map(({ id, providerId }) => ({ id, providerId }));
  },
});
