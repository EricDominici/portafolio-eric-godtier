import 'server-only';
import { cache } from 'react';
import {
  SNAPSHOT_ESSAYS,
  fetchSubstackEssaysUncached,
  type Essay,
  type EssaysResult,
  type FetchSubstackOptions,
} from '@/lib/essaysCore';

export type { Essay, EssaysResult, FetchSubstackOptions };
export { SNAPSHOT_ESSAYS };

export const fetchSubstackEssays = cache(
  async (limit = 10): Promise<EssaysResult> =>
    fetchSubstackEssaysUncached({ limit }),
);

export const getEssayBySlug = cache(
  async (slug: string): Promise<Essay | undefined> => {
    const { posts } = await fetchSubstackEssays(10);
    return (
      posts.find((post) => post.slug === slug) ??
      SNAPSHOT_ESSAYS.find((post) => post.slug === slug)
    );
  },
);
