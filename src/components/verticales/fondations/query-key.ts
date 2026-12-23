import type { IAgentInfo } from "#/models/authentication/agent";
import { getUserQueryKey } from "#/models/authentication/user/query-key";

/**
 * Fondation layout data is anonymised depending on the user's rights (through
 * its unité légale), hence the user in the key
 */
export const fondationLayoutQueryKey = (
  user: IAgentInfo | null,
  slug: string,
  page?: number
) => {
  const key = ["fondation-layout", getUserQueryKey(user), slug];
  return page === undefined ? key : [...key, page];
};
