import EssaysClient from '@/components/dom/EssaysClient';
import { fetchSubstackEssays } from '@/lib/essays';

export default async function Essays() {
  const { posts, source } = await fetchSubstackEssays({ limit: 3 });

  return <EssaysClient posts={posts} source={source} />;
}
