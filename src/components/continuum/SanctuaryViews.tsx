import Link from 'next/link';
import {
  CONTACT_CHANNELS,
  getResonancesForSlug,
  type InfluenceItem,
  type WorkItem,
} from '@/data/continuum';
import type { Essay } from '@/lib/essays';
import { ZeroLossLedger } from '@/components/frontier/ZeroLossLedger';
import { FlagshipArchitectureDiagram } from '@/components/continuum/FlagshipDiagrams';

export function WorkDetailContent({ work }: { work: WorkItem }) {
  const resonances = getResonancesForSlug(work.slug);
  const primaryContacts = CONTACT_CHANNELS.filter((c) => c.primary);

  return (
    <article className="space-y-8">
      <header className="space-y-4 border-b border-[var(--surface-border)] pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs mono-tabular uppercase tracking-[0.16em]">
          <span className="border border-monet/60 px-2.5 py-1 text-monet">
            {work.kind}
          </span>
          <span className="text-ink-muted">
            {work.plateau} · {work.sector} · {work.year}
          </span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl leading-[1.08] text-ink">
          {work.name}
        </h1>
        <p className="prose-editorial text-lg text-ink-secondary">
          {work.summary}
        </p>
        <dl className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2 text-sm">
          <div className="border border-[var(--surface-border)] p-3.5">
            <dt className="mono-tabular text-xs uppercase tracking-wider text-ink-muted">
              Rol ejercido
            </dt>
            <dd className="mt-1 text-ink font-medium">{work.role}</dd>
          </div>
          <div className="border border-[var(--surface-border)] p-3.5">
            <dt className="mono-tabular text-xs uppercase tracking-wider text-ink-muted">
              Impacto documentado
            </dt>
            <dd className="mt-1 text-monet font-medium">{work.impact}</dd>
          </div>
        </dl>
      </header>

      {work.flagship && <FlagshipArchitectureDiagram slug={work.slug} />}
      {work.slug === 'citizenaudit' && <ZeroLossLedger />}

      <section aria-label="Arco de ingeniería" className="prose-editorial space-y-6">
        <div>
          <h2 className="text-2xl">El riesgo inicial</h2>
          <p>{work.challenge}</p>
        </div>
        <div>
          <h2 className="text-2xl">La decisión de arquitectura</h2>
          <p>{work.decision}</p>
        </div>
        <div>
          <h2 className="text-2xl">Resultado operativo</h2>
          <p>{work.result}</p>
        </div>
      </section>

      <section aria-label="Stack técnico" className="space-y-3">
        <h2 className="mono-tabular text-xs uppercase tracking-[0.18em] text-ink-muted">
          Stack utilizado
        </h2>
        <ul className="flex flex-wrap gap-2">
          {work.tech.map((tech) => (
            <li
              key={tech}
              className="mono-tabular border border-[var(--surface-border)] px-3 py-1 text-xs text-ink-secondary"
            >
              {tech}
            </li>
          ))}
        </ul>
      </section>

      {resonances.length > 0 && (
        <section
          aria-label="Resonancias estructurales"
          className="space-y-3 border-t border-[var(--surface-border)] pt-6"
        >
          <h2 className="mono-tabular text-xs uppercase tracking-[0.18em] text-monet">
            Resonancias en el Relieve
          </h2>
          <ul className="space-y-3">
            {resonances.map((thread) => (
              <li
                key={thread.id}
                className="border border-[var(--surface-border)] p-4 text-sm"
              >
                <p className="font-medium text-ink">{thread.title}</p>
                <p className="mt-1 text-ink-secondary">{thread.synthesis}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="border-t border-[var(--surface-border)] pt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-ink-secondary">
          ¿Necesitas resolver un reto similar con rigor verificable?
        </p>
        <div className="flex flex-wrap gap-2">
          {primaryContacts.map((channel) => (
            <a
              key={channel.id}
              href={channel.href}
              target={channel.href.startsWith('https://') ? '_blank' : undefined}
              rel={
                channel.href.startsWith('https://')
                  ? 'noopener noreferrer'
                  : undefined
              }
              className="mono-tabular border border-monet px-4 py-2 text-xs uppercase tracking-wider text-ink hover:bg-monet/15 transition-colors min-h-[40px] inline-flex items-center"
            >
              {channel.label}
            </a>
          ))}
        </div>
      </footer>
    </article>
  );
}

export function EssayDetailContent({ essay }: { essay: Essay }) {
  return (
    <article className="space-y-8">
      <header className="space-y-4 border-b border-[var(--surface-border)] pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs mono-tabular uppercase tracking-[0.16em]">
          <span className="border border-monet/60 px-2.5 py-1 text-monet">
            Ensayo
          </span>
          <span className="text-ink-muted">{essay.pubDate}</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl leading-[1.08] text-ink">
          {essay.title}
        </h1>
      </header>

      <div
        className="prose-editorial"
        dangerouslySetInnerHTML={{ __html: essay.contentHtml }}
      />

      <footer className="border-t border-[var(--surface-border)] pt-6 flex flex-wrap items-center justify-between gap-4">
        <a
          href={essay.link}
          target="_blank"
          rel="noopener noreferrer"
          className="mono-tabular text-xs uppercase tracking-wider text-monet underline underline-offset-4"
        >
          Leer edición original en Substack ↗
        </a>
        <Link
          href="/obras"
          className="mono-tabular text-xs uppercase tracking-wider text-ink-secondary hover:text-ink"
        >
          Ir al Dossier de Obras →
        </Link>
      </footer>
    </article>
  );
}

export function InfluenceDetailContent({
  influence,
}: {
  influence: InfluenceItem;
}) {
  const resonances = getResonancesForSlug(influence.slug);

  return (
    <article className="space-y-8">
      <header className="space-y-4 border-b border-[var(--surface-border)] pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs mono-tabular uppercase tracking-[0.16em]">
          <span className="border border-m4/70 px-2.5 py-1 text-ink">
            {influence.kind}
          </span>
          <span className="text-ink-muted">Meseta M4 · Arte y Filosofía</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl leading-[1.08] text-ink">
          {influence.name}
        </h1>
        <p className="text-base text-ink-secondary">{influence.subtitle}</p>
      </header>

      <section className="prose-editorial space-y-6">
        <div>
          <h2 className="text-2xl">La mirada</h2>
          <p>{influence.summary}</p>
        </div>
        <div>
          <h2 className="text-2xl">Cómo se traduce al oficio</h2>
          <p>{influence.connectionToCraft}</p>
        </div>
      </section>

      {resonances.length > 0 && (
        <section className="space-y-3 border-t border-[var(--surface-border)] pt-6">
          <h2 className="mono-tabular text-xs uppercase tracking-[0.18em] text-monet">
            Obras conectadas
          </h2>
          <ul className="space-y-3">
            {resonances.map((thread) => (
              <li
                key={thread.id}
                className="border border-[var(--surface-border)] p-4 text-sm"
              >
                <p className="font-medium text-ink">{thread.title}</p>
                <p className="mt-1 text-ink-secondary">{thread.synthesis}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
