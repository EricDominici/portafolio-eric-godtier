import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getEssayBySlug } from '@/lib/essays';
import { PaperModeToggle } from '@/components/continuum/PaperModeToggle';
import { EssayDetailContent } from '@/components/continuum/SanctuaryViews';

interface EssayPageProps {
  params: Promise<{ slug: string }>;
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
        <EssayDetailContent essay={essay} />
      </div>
    </main>
  );
}
