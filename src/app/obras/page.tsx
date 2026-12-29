import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ASSET_LEDGER,
  CONTACT_CHANNELS,
  getFlagshipWorks,
  getVerifiedWorks,
} from '@/data/continuum';
import { WorksDossierClient } from '@/components/continuum/WorksDossierClient';

export const metadata: Metadata = {
  title: 'Dossier Ejecutivo de Obras',
  description:
    '18 sistemas reales entregados en producción, capacidades verificadas y contacto ejecutivo directo de Eric Dominici.',
};

export default function ObrasPage() {
  const flagships = getFlagshipWorks();
  const verifiedWorks = getVerifiedWorks();
  const primaryContacts = CONTACT_CHANNELS.filter((c) => c.primary);

  return (
    <main
      id="contenido-principal"
      className="relative z-10 min-h-[100svh] bg-territory/95 px-5 pt-10 pb-28 sm:px-8 sm:pt-14 md:pb-14"
    >
      <div className="mx-auto max-w-6xl space-y-14">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--surface-border)] pb-6">
          <div className="space-y-2">
            <Link
              href="/"
              className="mono-tabular text-xs uppercase tracking-[0.18em] text-ink-muted hover:text-monet transition-colors"
            >
              ← Volver al Mirador
            </Link>
            <h1 className="font-serif text-4xl sm:text-6xl text-ink">
              Dossier Ejecutivo
            </h1>
            <p className="max-w-2xl text-sm sm:text-base text-ink-secondary">
              Lectura directa en menos de 60 segundos: 4 obras bandera,{' '}
              {verifiedWorks.length} sistemas verificados por sector y contacto
              directo.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {primaryContacts.map((channel) => (
              <a
                key={channel.id}
                href={channel.href}
                target={
                  channel.href.startsWith('https://') ? '_blank' : undefined
                }
                rel={
                  channel.href.startsWith('https://')
                    ? 'noopener noreferrer'
                    : undefined
                }
                className="mono-tabular border border-monet bg-monet/15 px-4 py-2.5 text-xs uppercase tracking-wider text-ink hover:bg-monet/25 transition-colors min-h-[44px] inline-flex items-center"
              >
                {channel.label}
              </a>
            ))}
          </div>
        </header>

        {/* 4 Obras Bandera */}
        <section aria-labelledby="flagships-title" className="space-y-5">
          <h2
            id="flagships-title"
            className="mono-tabular text-xs uppercase tracking-[0.2em] text-monet"
          >
            4 Obras Bandera
          </h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {flagships.map((work) => (
              <li key={work.slug}>
                <Link
                  href={`/obras/${work.slug}`}
                  className="group block h-full border border-monet/40 bg-sanctuary p-6 transition-colors hover:border-monet"
                >
                  <div className="flex items-center justify-between text-xs mono-tabular text-ink-muted">
                    <span>
                      {work.kind} · {work.sector}
                    </span>
                    <span>{work.year}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-3xl text-ink group-hover:text-monet transition-colors">
                    {work.name}
                  </h3>
                  <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                    {work.summary}
                  </p>
                  <p className="mt-4 mono-tabular text-xs text-monet">
                    {work.impact}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Archivo Filtrable Completo */}
        <section aria-labelledby="archivo-completo" className="space-y-5">
          <h2
            id="archivo-completo"
            className="mono-tabular text-xs uppercase tracking-[0.2em] text-ink-muted"
          >
            Archivo Completo ({verifiedWorks.length} sistemas verificados)
          </h2>
          <WorksDossierClient works={verifiedWorks} />
        </section>

        {/* Capacidades e Inventario */}
        <section aria-labelledby="capacidades-title" className="space-y-5">
          <h2
            id="capacidades-title"
            className="mono-tabular text-xs uppercase tracking-[0.2em] text-ink-muted"
          >
            Capacidades y Validación
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {ASSET_LEDGER.map((group) => (
              <div
                key={group.id}
                className="border border-[var(--surface-border)] bg-sanctuary p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-2xl text-ink">{group.title}</h3>
                  <span className="mono-tabular text-xs text-ink-muted">
                    {group.id}
                  </span>
                </div>
                <p className="text-xs mono-tabular text-monet">
                  {group.roles.join(' · ')}
                </p>
                <ul className="space-y-1.5 text-sm text-ink-secondary">
                  {group.validation.map((item) => (
                    <li key={item}>— {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
