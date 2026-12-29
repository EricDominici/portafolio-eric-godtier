import { notFound } from 'next/navigation';
import { getInfluenceBySlug } from '@/data/continuum';
import { SanctuaryShell } from '@/components/continuum/SanctuaryShell';
import { InfluenceDetailContent } from '@/components/continuum/SanctuaryViews';

interface InterceptedInfluenceProps {
  params: Promise<{ slug: string }>;
}

export default async function InterceptedInfluencePage({
  params,
}: InterceptedInfluenceProps) {
  const { slug } = await params;
  const influence = getInfluenceBySlug(slug);
  if (!influence) notFound();

  return (
    <SanctuaryShell slug={influence.slug} label={`Lente: ${influence.name}`}>
      <InfluenceDetailContent influence={influence} />
    </SanctuaryShell>
  );
}
