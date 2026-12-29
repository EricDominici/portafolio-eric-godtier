import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SNAPSHOT_ESSAYS, getEssayBySlug } from '@/lib/essays';
import { PaperModeToggle } from '@/components/continuum/PaperModeToggle';
import { EssayDetailContent } from '@/components/continuum/SanctuaryViews';

interface EssayPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams(): Array<{ slug: string }> {
  return SNAPSHOT_ESSAYS.map((essay) => ({ slug: essay.slug }));
}

export async function generateMetadata({
  params,
}: EssayPageProps): Promise<Metadata> {
  const { slug } = await params;
  const essay = await getEssayBySlug(slug);
  if (!essay) {
    return { title: 'Ensayo no encontrado' };
  }
  return {
    title: essay.title,
    description: essay.contentSnippet,
  };
}

export default async function EssayCanonicalPage({ params }: EssayPageProps) {
  const { slug } = await params;
  const essay = await getEssayBySlug(slug);
  if (!essay) notFound();

  return (
    <main
      id="contenido-principal"
      className="folio-ramp relative z-10 min-h-[100svh] px-5 pt-10 pb-28 sm:px-8 sm:pt-14 md:pb-14"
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
        <EssayDetailContent essay={essay} />
      </div>
    </main>
  );
}
