import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getVerifiedWorks, getWorkBySlug } from '@/data/continuum';
import { PaperModeToggle } from '@/components/continuum/PaperModeToggle';
import { WorkDetailContent } from '@/components/continuum/SanctuaryViews';

interface WorkPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams(): Array<{ slug: string }> {
  return getVerifiedWorks().map((work) => ({ slug: work.slug }));
}

export async function generateMetadata({
  params,
}: WorkPageProps): Promise<Metadata> {
  const { slug } = await params;
  const work = getWorkBySlug(slug);
  if (!work) {
    return { title: 'Obra no encontrada' };
  }
  return {
    title: work.name,
    description: `${work.role} · ${work.impact}. ${work.summary}`,
  };
}

export default async function WorkCanonicalPage({ params }: WorkPageProps) {
  const { slug } = await params;
  const work = getWorkBySlug(slug);
  if (!work) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: work.name,
    description: work.summary,
    datePublished: work.year,
    author: {
      '@type': 'Person',
      name: 'Eric Dominici',
      url: 'https://ericdominici.com',
    },
    keywords: work.tech.join(', '),
  };

  return (
    <main
      id="contenido-principal"
      className="folio-ramp surface-dark-editorial relative z-10 min-h-[100svh] px-5 py-10 sm:px-8 sm:py-14"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--surface-border)] pb-4">
          <div className="flex items-center gap-4 text-xs mono-tabular">
            <Link
              href="/"
              className="uppercase tracking-wider text-ink-muted hover:text-monet transition-colors"
            >
              ← Mirador
            </Link>
            <Link
              href="/obras"
              className="uppercase tracking-wider text-ink-muted hover:text-monet transition-colors"
            >
              Dossier
            </Link>
          </div>
          <PaperModeToggle />
        </div>
        <WorkDetailContent work={work} />
      </div>
    </main>
  );
}
