import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getInfluenceBySlug, getVerifiedInfluences } from '@/data/continuum';
import { PaperModeToggle } from '@/components/continuum/PaperModeToggle';
import { InfluenceDetailContent } from '@/components/continuum/SanctuaryViews';

interface InfluencePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams(): Array<{ slug: string }> {
  return getVerifiedInfluences().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: InfluencePageProps): Promise<Metadata> {
  const { slug } = await params;
  const influence = getInfluenceBySlug(slug);
  if (!influence) {
    return { title: 'Lente no encontrado' };
  }
  return {
    title: influence.name,
    description: `${influence.subtitle}. ${influence.summary}`,
  };
}

export default async function InfluenceCanonicalPage({
  params,
}: InfluencePageProps) {
  const { slug } = await params;
  const influence = getInfluenceBySlug(slug);
  if (!influence) notFound();

  return (
    <main
      id="contenido-principal"
      className="folio-ramp surface-dark-editorial relative z-10 min-h-[100svh] px-5 py-10 sm:px-8 sm:py-14"
    >
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--surface-border)] pb-4">
          <Link
            href="/"
            className="mono-tabular text-xs uppercase tracking-wider text-ink-muted hover:text-monet transition-colors"
          >
            ← Volver al Mirador
          </Link>
          <PaperModeToggle />
        </div>
        <InfluenceDetailContent influence={influence} />
      </div>
    </main>
  );
}
