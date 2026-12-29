import { notFound } from 'next/navigation';
import { getWorkBySlug } from '@/data/continuum';
import { SanctuaryShell } from '@/components/continuum/SanctuaryShell';
import { WorkDetailContent } from '@/components/continuum/SanctuaryViews';

interface InterceptedWorkProps {
  params: Promise<{ slug: string }>;
}

export default async function InterceptedWorkPage({
  params,
}: InterceptedWorkProps) {
  const { slug } = await params;
  const work = getWorkBySlug(slug);
  if (!work) notFound();

  return (
    <SanctuaryShell slug={work.slug} label={`Obra: ${work.name}`}>
      <WorkDetailContent work={work} />
    </SanctuaryShell>
  );
}
