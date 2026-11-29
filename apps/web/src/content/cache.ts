import "server-only";

import { unstable_cache } from "next/cache";

export const BACKSTOP_REVALIDATE_SECONDS = 86_400;

export type CachePolicy = {
  key: string[];
  tags: string[];
  draft: boolean;
  revalidate?: number;
};

export async function cachedRead<T>(
  policy: CachePolicy,
  read: () => Promise<T>,
): Promise<T> {
  if (policy.draft) return read();
  return unstable_cache(read, policy.key, {
    tags: policy.tags,
    revalidate: policy.revalidate ?? BACKSTOP_REVALIDATE_SECONDS,
  })();
}
