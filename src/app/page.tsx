import Link from 'next/link';
import {
  PLATEAUS,
  getFlagshipWorks,
  getVerifiedInfluences,
  getVerifiedWorks,
} from '@/data/continuum';
import { fetchSubstackEssays } from '@/lib/essays';
import { ActiveTrace } from '@/components/continuum/ActiveTrace';
import { PlateauAnchors } from '@/components/continuum/PlateauAnchors';
import { PeakEndMirror } from '@/components/continuum/PeakEndMirror';
import { HeaderFrontierTriggers } from '@/components/frontier/HeaderFrontierTriggers';
import { ZeroLossLedgerDeferred } from '@/components/frontier/ZeroLossLedgerDeferred';

export default async function HomePage() {
  const verifiedWorks = getVerifiedWorks();
  const flagships = getFlagshipWorks();
  const m2Works = verifiedWorks.filter((w) => w.plateau === 'M2');
  const m3Works = verifiedWorks.filter((w) => w.plateau === 'M3');
  const influences = getVerifiedInfluences();
  const { posts: essays } = await fetchSubstackEssays(4);

  return (
    <div className="relative z-10 flex min-h-[100dvh] flex-col">
      {/* Navegación superior fija con scrim legible y cero recorte a 1344x756 */}
      <header
        data-site-header="true"
        className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-4 border-b border-[var(--surface-border)] bg-territory/86 backdrop-blur-md px-4 py-3.5 sm:px-6 lg:px-8"
      >
        <div className="flex items-center gap-2.5 shrink-0">
          <span
            aria-hidden="true"
            className="mono-tabular text-xs text-monet"
          >
            +
          </span>
          <span className="mono-tabular text-xs uppercase tracking-[0.2em] text-ink whitespace-nowrap">
            00 · El Mirador
          </span>
        </div>

        <nav
          aria-label="Navegación principal"
          className="flex items-center gap-3.5 sm:gap-5 text-xs sm:text-sm text-ink-secondary whitespace-nowrap shrink-0"
        >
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
        {/* ESCALA 0 — EL MIRADOR (100dvh alineado al canvas, pb-28 libera el CTA sobre MobileDock) */}
        <section
          aria-label="El Mirador"
          className="relative flex min-h-[100dvh] flex-col justify-end items-center px-5 pt-24 pb-28 sm:pb-24 md:pb-16 text-center"
        >
          <div className="max-w-3xl space-y-4">
            <h1 className="font-serif text-5xl sm:text-7xl md:text-[5.5rem] leading-[0.98] tracking-[-0.02em] text-ink drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)]">
              Eric Dominici
            </h1>
            <p className="mx-auto max-w-xl text-sm sm:text-base text-ink-secondary leading-relaxed drop-shadow-[0_1px_10px_rgba(0,0,0,0.6)]">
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
                data-primary-cta="true"
                className="mono-tabular inline-flex items-center gap-2 border border-monet/80 bg-territory/82 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-ink hover:bg-monet/20 transition-colors min-h-[44px]"
              >
                Ver Obras de Impacto
              </Link>
            </div>
          </div>
        </section>

        {/* ESCALA 1 — EL RELIEVE ARMÓNICO (Ventanas abiertas al paisaje, sin telón continuo al 92%) */}
        <div id="mesetas" className="relative space-y-24 sm:space-y-32 pt-20 pb-24">
          {/* Estación de Entrada + Ondas de Interferencia sobre ventana traslúcida */}
          <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[var(--surface-border-strong)] bg-territory/76 backdrop-blur-md px-5 py-4">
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

            <PlateauAnchors />
          </div>

          {/* M1 — Obras & Sistemas Críticos (Layout editorial asimétrico + ZeroLossLedger en vivo) */}
          <section
            aria-labelledby="meseta-m1"
            className="mx-auto max-w-6xl px-5 sm:px-8 space-y-10"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--surface-border)] bg-territory/78 backdrop-blur-md p-6">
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

            {/* Grid asimétrico 12 columnas para romper la monotonía de tarjetas iguales */}
            <ul className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {flagships.map((work, idx) => (
                <li
                  key={work.slug}
                  className={idx === 0 || idx === 3 ? 'lg:col-span-7' : 'lg:col-span-5'}
                >
                  <Link
                    href={`/obras/${work.slug}`}
                    className="group flex h-full flex-col justify-between border border-[var(--surface-border-strong)] bg-sanctuary/88 backdrop-blur-md p-6 sm:p-7 transition-colors hover:border-monet"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs mono-tabular text-ink-muted">
                        <span>
                          {work.kind} · {work.sector}
                        </span>
                        <span>{work.year}</span>
                      </div>
                      <h3 className="mt-3 font-serif text-3xl sm:text-4xl text-ink group-hover:text-monet transition-colors">
                        {work.name}
                      </h3>
                      <p className="mt-2.5 text-sm sm:text-base text-ink-secondary leading-relaxed">
                        {work.summary}
                      </p>
                    </div>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--surface-border)] pt-3.5 text-xs mono-tabular">
                      <span className="text-monet">{work.impact}</span>
                      <span className="text-ink-muted">
                        Ver arquitectura + caso →
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>

            {/* Artefacto Ejecutable promovido a portada (lazy below-the-fold + eyebrow con scrim oscuro AA/APCA) */}
            <div className="border border-[var(--surface-border-strong)] bg-territory/90 backdrop-blur-md">
              <div className="border-b border-[var(--surface-border)] bg-sanctuary/95 px-4 py-2.5 sm:px-6">
                <p className="mono-tabular text-xs uppercase tracking-[0.2em] text-monet">
                  Prueba en vivo · Sabotea una arquitectura de cero pérdida
                </p>
              </div>
              <div className="p-0">
                <ZeroLossLedgerDeferred />
              </div>
            </div>
          </section>

          {/* M2 — Frontera, IA & Creación (Banda horizontal editorial con aire al relieve) */}
          <section
            aria-labelledby="meseta-m2"
            className="mx-auto max-w-6xl px-5 sm:px-8 space-y-8"
          >
            <div className="space-y-2 border-l-2 border-m2 bg-territory/76 backdrop-blur-md px-6 py-5">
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

            <ul className="divide-y divide-[var(--surface-border)] border border-[var(--surface-border-strong)] bg-sanctuary/86 backdrop-blur-md">
              {m2Works.map((work) => (
                <li key={work.slug}>
                  <Link
                    href={`/obras/${work.slug}`}
                    className="group flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 hover:bg-monet/5 transition-colors"
                  >
                    <div className="space-y-1 max-w-2xl">
                      <span className="mono-tabular text-xs text-ink-muted">
                        {work.kind} · {work.role} · {work.year}
                      </span>
                      <h3 className="font-serif text-2xl sm:text-3xl text-ink group-hover:text-monet transition-colors">
                        {work.name}
                      </h3>
                      <p className="text-sm text-ink-secondary">
                        {work.summary}
                      </p>
                    </div>
                    <span className="mono-tabular text-xs text-monet shrink-0">
                      {work.impact} →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* M3 — Humano, Mentoría & Palabra (Incluye PTD Cincinnatus & TalentFlow + Substack revista) */}
          <section
            aria-labelledby="meseta-m3"
            className="mx-auto max-w-6xl px-5 sm:px-8 space-y-8"
          >
            <div className="space-y-2 border-l-2 border-m3 bg-territory/76 backdrop-blur-md px-6 py-5">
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

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Columna izquierda: Mentoría y Ecosistemas Humanos (PTD + TalentFlow) */}
              <div className="lg:col-span-5 space-y-4">
                <p className="mono-tabular text-xs uppercase tracking-[0.18em] text-m3">
                  Mentoría &amp; Ecosistemas
                </p>
                {m3Works.map((work) => (
                  <Link
                    key={work.slug}
                    href={`/obras/${work.slug}`}
                    className="group block border border-[var(--surface-border-strong)] bg-sanctuary/88 backdrop-blur-md p-6 transition-colors hover:border-m3"
                  >
                    <span className="mono-tabular text-xs text-ink-muted">
                      {work.role} · {work.year}
                    </span>
                    <h3 className="mt-2 font-serif text-3xl text-ink group-hover:text-monet transition-colors">
                      {work.name}
                    </h3>
                    <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                      {work.summary}
                    </p>
                    <p className="mt-4 mono-tabular text-xs text-monet">
                      {work.impact} →
                    </p>
                  </Link>
                ))}
              </div>

              {/* Columna derecha: Ensayos Substack en ritmo editorial de revista */}
              <div className="lg:col-span-7 space-y-4">
                <p className="mono-tabular text-xs uppercase tracking-[0.18em] text-ink-muted">
                  Ensayos Recientes · Substack Sanitizado
                </p>
                <div className="divide-y divide-[var(--surface-border)] border border-[var(--surface-border-strong)] bg-sanctuary/88 backdrop-blur-md">
                  {essays.map((essay) => (
                    <Link
                      key={essay.slug}
                      href={`/escritos/${essay.slug}`}
                      className="group block p-5 sm:p-6 hover:bg-monet/5 transition-colors"
                    >
                      <span className="mono-tabular text-xs text-ink-muted">
                        Ensayo · {essay.pubDate}
                      </span>
                      <h3 className="mt-1.5 font-serif text-2xl sm:text-3xl text-ink group-hover:text-monet transition-colors">
                        {essay.title}
                      </h3>
                      <p className="mt-2 prose-editorial text-sm text-ink-secondary line-clamp-2">
                        {essay.contentSnippet}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* M4 — Arte, Filosofía & Mundos (Piezas tipográficas de ensayo Newsreader) */}
          <section
            aria-labelledby="meseta-m4"
            className="mx-auto max-w-6xl px-5 sm:px-8 space-y-8"
          >
            <div className="space-y-2 border-l-2 border-m4 bg-territory/76 backdrop-blur-md px-6 py-5">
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

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {influences.map((lens) => (
                <Link
                  key={lens.slug}
                  href={`/influencias/${lens.slug}`}
                  className="group block border-t border-[var(--surface-border-strong)] bg-sanctuary/84 backdrop-blur-md p-6 sm:p-7 transition-colors hover:border-m4"
                >
                  <p className="mono-tabular text-[11px] uppercase tracking-[0.18em] text-m4">
                    {lens.kind} · {lens.subtitle}
                  </p>
                  <h3 className="mt-2 font-serif italic text-3xl sm:text-4xl text-ink group-hover:text-monet transition-colors">
                    {lens.name}
                  </h3>
                  <p className="mt-3 prose-editorial text-sm sm:text-base text-ink-secondary leading-relaxed">
                    {lens.connectionToCraft}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Cierre Peak-End abierto al horizonte con Trazo Espejo + 3 Puertas */}
        <PeakEndMirror />
      </main>
    </div>
  );
}
