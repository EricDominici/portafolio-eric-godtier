import Link from 'next/link';
import {
  CONTACT_CHANNELS,
  PLATEAUS,
  getFlagshipWorks,
  getPendingItems,
  getVerifiedInfluences,
  getVerifiedWorks,
} from '@/data/continuum';
import { fetchSubstackEssays } from '@/lib/essays';
import { ActiveTrace } from '@/components/continuum/ActiveTrace';
import { PlateauAnchors } from '@/components/continuum/PlateauAnchors';
import { HeaderFrontierTriggers } from '@/components/frontier/HeaderFrontierTriggers';

export default async function HomePage() {
  const verifiedWorks = getVerifiedWorks();
  const flagships = getFlagshipWorks();
  const influences = getVerifiedInfluences();
  const pendingItems = getPendingItems();
  const { posts: essays } = await fetchSubstackEssays({ limit: 4 });

  return (
    <div className="relative z-10 flex min-h-[100svh] flex-col">
      {/* Navegación superior sobria alineada a kv01 */}
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-4 sm:px-8 sm:py-5 bg-gradient-to-b from-territory/80 via-territory/35 to-transparent">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="mono-tabular text-xs text-ink-muted"
          >
            +
          </span>
          <span className="mono-tabular text-xs uppercase tracking-[0.22em] text-ink-secondary">
            00 · El Mirador
          </span>
        </div>

        <nav aria-label="Navegación principal" className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm text-ink-secondary">
          <Link
            href="/obras"
            className="hover:text-ink transition-colors py-1"
          >
            Obras (60s)
          </Link>
          <HeaderFrontierTriggers />
          <a
            href="#contacto"
            className="hover:text-ink transition-colors py-1"
          >
            Contacto
          </a>
        </nav>
      </header>

      <main id="contenido-principal" className="flex-1">
        {/* ESCALA 0 — EL MIRADOR (Dieta estricta de 3 focos sobre horizonte en calma) */}
        <section
          aria-label="El Mirador"
          className="relative flex min-h-[100svh] flex-col justify-end items-center px-5 pb-12 pt-28 sm:pb-16 text-center"
        >
          <div className="max-w-3xl space-y-4">
            <h1 className="font-serif text-5xl sm:text-7xl md:text-[5.5rem] leading-[0.98] tracking-[-0.02em] text-ink drop-shadow-[0_2px_18px_rgba(0,0,0,0.55)]">
              Eric Dominici
            </h1>
            <p className="mx-auto max-w-xl text-sm sm:text-base text-ink-secondary leading-relaxed">
              Sistemas que no pueden fallar. Una mente que se niega a vivir en
              una sola disciplina.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <a
                href="#mesetas"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm text-ink hover:text-monet transition-colors min-h-[44px]"
              >
                Descender al Territorio <span aria-hidden="true">↓</span>
              </a>
              <Link
                href="/obras"
                className="mono-tabular inline-flex items-center gap-2 border border-monet/70 bg-territory/75 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-ink hover:bg-monet/20 transition-colors min-h-[44px]"
              >
                Ver Obras de Impacto
              </Link>
            </div>
          </div>
        </section>

        {/* ESCALA 1 — LAS 4 MESETAS (Contenido 100% verificado, SSR Tier 0) */}
        <div
          id="mesetas"
          className="relative bg-territory/92 backdrop-blur-[2px] border-t border-[var(--surface-border)]"
        >
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24 space-y-24">
            {/* Barra de contexto y trazo activo sin denominador finito */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--surface-border)] pb-6">
              <div>
                <p className="mono-tabular text-xs uppercase tracking-[0.2em] text-monet">
                  El Relieve Armónico · 4 Mesetas
                </p>
                <p className="mt-1 text-sm text-ink-secondary">
                  {verifiedWorks.length} sistemas verificados en archivo,
                  ensayos en vivo y lentes estructurales.
                </p>
              </div>
              <ActiveTrace />
            </div>

            {/* Ondas de Interferencia y Estaciones de Resonancia */}
            <PlateauAnchors />

            {/* M1 — Obras & Sistemas Críticos */}
            <section aria-labelledby="meseta-m1" className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-2">
                  <p
                    className="mono-tabular text-xs uppercase tracking-[0.2em]"
                    style={{ color: PLATEAUS[0]?.pigmentHex }}
                  >
                    Meseta {PLATEAUS[0]?.code} · {PLATEAUS[0]?.id}
                  </p>
                  <h2
                    id="meseta-m1"
                    className="font-serif text-3xl sm:text-5xl text-ink"
                  >
                    {PLATEAUS[0]?.title}
                  </h2>
                  <p className="max-w-2xl text-sm sm:text-base text-ink-secondary">
                    {PLATEAUS[0]?.description}
                  </p>
                </div>
                <Link
                  href="/obras"
                  className="mono-tabular text-xs uppercase tracking-wider text-monet underline underline-offset-4 py-2"
                >
                  Abrir Dossier completo ({verifiedWorks.length}) →
                </Link>
              </div>

              <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {flagships.map((work) => (
                  <li key={work.slug}>
                    <Link
                      href={`/obras/${work.slug}`}
                      className="group block h-full border border-[var(--surface-border)] bg-sanctuary/90 p-6 transition-colors hover:border-monet"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs mono-tabular text-ink-muted">
                        <span>
                          {work.kind} · {work.sector}
                        </span>
                        <span>{work.year}</span>
                      </div>
                      <h3 className="mt-2 font-serif text-2xl sm:text-3xl text-ink group-hover:text-monet transition-colors">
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

            {/* M2 — Frontera, IA & Creación */}
            <section aria-labelledby="meseta-m2" className="space-y-8">
              <div className="space-y-2">
                <p
                  className="mono-tabular text-xs uppercase tracking-[0.2em]"
                  style={{ color: PLATEAUS[1]?.pigmentHex }}
                >
                  Meseta {PLATEAUS[1]?.code} · {PLATEAUS[1]?.id}
                </p>
                <h2
                  id="meseta-m2"
                  className="font-serif text-3xl sm:text-5xl text-ink"
                >
                  {PLATEAUS[1]?.title}
                </h2>
                <p className="max-w-2xl text-sm sm:text-base text-ink-secondary">
                  {PLATEAUS[1]?.description}
                </p>
              </div>

              <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {verifiedWorks
                  .filter((w) => w.plateau === 'M2')
                  .map((work) => (
                    <li key={work.slug}>
                      <Link
                        href={`/obras/${work.slug}`}
                        className="group block h-full border border-[var(--surface-border)] bg-sanctuary/90 p-5 transition-colors hover:border-m2"
                      >
                        <span className="mono-tabular text-xs text-ink-muted">
                          {work.kind} · {work.year}
                        </span>
                        <h3 className="mt-2 font-serif text-2xl text-ink group-hover:text-monet transition-colors">
                          {work.name}
                        </h3>
                        <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                          {work.summary}
                        </p>
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>

            {/* M3 — Humano, Mentoría & Palabra */}
            <section aria-labelledby="meseta-m3" className="space-y-8">
              <div className="space-y-2">
                <p
                  className="mono-tabular text-xs uppercase tracking-[0.2em]"
                  style={{ color: PLATEAUS[2]?.pigmentHex }}
                >
                  Meseta {PLATEAUS[2]?.code} · {PLATEAUS[2]?.id}
                </p>
                <h2
                  id="meseta-m3"
                  className="font-serif text-3xl sm:text-5xl text-ink"
                >
                  {PLATEAUS[2]?.title}
                </h2>
                <p className="max-w-2xl text-sm sm:text-base text-ink-secondary">
                  {PLATEAUS[2]?.description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {essays.map((essay) => (
                  <Link
                    key={essay.slug}
                    href={`/escritos/${essay.slug}`}
                    className="group block border border-[var(--surface-border)] bg-sanctuary/90 p-5 transition-colors hover:border-m3"
                  >
                    <span className="mono-tabular text-xs text-ink-muted">
                      Ensayo · {essay.pubDate}
                    </span>
                    <h3 className="mt-2 font-serif text-2xl text-ink group-hover:text-monet transition-colors">
                      {essay.title}
                    </h3>
                    <p className="mt-2 text-sm text-ink-secondary line-clamp-3">
                      {essay.contentSnippet}
                    </p>
                  </Link>
                ))}
              </div>
            </section>

            {/* M4 — Arte, Filosofía & Mundos */}
            <section aria-labelledby="meseta-m4" className="space-y-8">
              <div className="space-y-2">
                <p
                  className="mono-tabular text-xs uppercase tracking-[0.2em]"
                  style={{ color: PLATEAUS[3]?.pigmentHex }}
                >
                  Meseta {PLATEAUS[3]?.code} · {PLATEAUS[3]?.id}
                </p>
                <h2
                  id="meseta-m4"
                  className="font-serif text-3xl sm:text-5xl text-ink"
                >
                  {PLATEAUS[3]?.title}
                </h2>
                <p className="max-w-2xl text-sm sm:text-base text-ink-secondary">
                  {PLATEAUS[3]?.description}
                </p>
              </div>

              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {influences.map((lens) => (
                  <li key={lens.slug}>
                    <Link
                      href={`/influencias/${lens.slug}`}
                      className="group block h-full border border-[var(--surface-border)] bg-sanctuary/90 p-5 transition-colors hover:border-m4"
                    >
                      <span className="mono-tabular text-xs text-ink-muted">
                        {lens.kind}
                      </span>
                      <h3 className="mt-2 font-serif text-2xl text-ink group-hover:text-monet transition-colors">
                        {lens.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-ink-secondary leading-relaxed">
                        {lens.subtitle}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            {/* Horizonte — En Formación (transparencia sin inventar contenido) */}
            {pendingItems.length > 0 && (
              <section
                aria-labelledby="horizonte-formacion"
                className="border border-[var(--surface-border)] bg-elevated/60 p-6 sm:p-8 space-y-3"
              >
                <p className="mono-tabular text-xs uppercase tracking-[0.2em] text-monet">
                  Horizonte · En formación
                </p>
                <h2
                  id="horizonte-formacion"
                  className="font-serif text-2xl sm:text-3xl text-ink"
                >
                  Territorio abierto, nunca cerrado
                </h2>
                <p className="max-w-2xl text-sm text-ink-secondary leading-relaxed">
                  Algunas líneas activas aún están documentando evidencia
                  pública verificable antes de abrir ficha completa:{' '}
                  <span className="text-ink">
                    {pendingItems.map((item) => item.name).join(' · ')}
                  </span>
                  .
                </p>
              </section>
            )}

            {/* Cierre Peak-End + Contacto Ejecutivo Directo */}
            <footer
              id="contacto"
              className="border-t border-[var(--surface-border)] pt-12 pb-24 md:pb-8 space-y-8"
            >
              <div className="max-w-2xl space-y-3">
                <p className="mono-tabular text-xs uppercase tracking-[0.2em] text-monet">
                  Contacto directo
                </p>
                <h2 className="font-serif text-3xl sm:text-5xl text-ink leading-tight">
                  ¿Qué sistema o problema real vale la pena construir ahora?
                </h2>
                <p className="text-sm sm:text-base text-ink-secondary">
                  Disponible para roles de liderazgo técnico, arquitectura de
                  producto, sistemas de datos críticos e IA aplicada.
                </p>
              </div>

              <ul className="flex flex-wrap gap-3">
                {CONTACT_CHANNELS.map((channel) => (
                  <li key={channel.id}>
                    <a
                      href={channel.href}
                      target={
                        channel.href.startsWith('https://')
                          ? '_blank'
                          : undefined
                      }
                      rel={
                        channel.href.startsWith('https://')
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      className={`mono-tabular inline-flex items-center gap-2 border px-4 py-2.5 text-xs uppercase tracking-wider transition-colors min-h-[44px] ${
                        channel.primary
                          ? 'border-monet bg-monet/15 text-ink hover:bg-monet/25'
                          : 'border-[var(--surface-border-strong)] text-ink-secondary hover:border-monet hover:text-ink'
                      }`}
                    >
                      <span>{channel.label}</span>
                      <span className="text-ink-muted">· {channel.display}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </footer>
          </div>
        </div>
      </main>
    </div>
  );
}
