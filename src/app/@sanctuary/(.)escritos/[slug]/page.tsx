import { notFound } from 'next/navigation';
import { getEssayBySlug } from '@/lib/essays';
import { SanctuaryShell } from '@/components/continuum/SanctuaryShell';
import { EssayDetailContent } from '@/components/continuum/SanctuaryViews';

interface InterceptedEssayProps {
  params: Promise<{ slug: string }>;
}

export default async function InterceptedEssayPage({
  params,
}: InterceptedEssayProps) {
  const { slug } = await params;
  const essay = await getEssayBySlug(slug);
  if (!essay) notFound();

  return (
    <SanctuaryShell slug={essay.slug} label={`Ensayo: ${essay.title}`}>
      <EssayDetailContent essay={essay} />
    </SanctuaryShell>
  );
}
