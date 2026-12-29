import { Suspense } from 'react';
import Scene from '@/components/canvas/Scene';
import ScrambleText from '@/components/dom/ScrambleText';
import ProjectArchive from '@/components/dom/ProjectArchive';
import CreatorConsole from '@/components/dom/CreatorConsole';
import Essays from '@/components/dom/Essays';
import { EssaysSkeleton } from '@/components/dom/EssaysClient';
import TechBento from '@/components/dom/TechBento';
import ContactTerminal from '@/components/dom/ContactTerminal';
import TimelineDOM from '@/components/dom/TimelineDOM';
import { HERO_METRICS } from '@/data/portfolio';

export default function Home() {
  return (
    <main className="relative w-full selection:bg-brand-orange selection:text-white">
      {/* Escena WebGL del Hero */}
      <Scene />

      {/* Contenido DOM principal */}
      <div className="relative z-10 w-full">
        {/* HERO SECTION */}
        <section
          aria-label="Presentación"
          className="min-h-[140vh] md:min-h-[180vh] w-full flex flex-col items-center justify-start pt-[26vh] md:pt-[30vh] pointer-events-none"
        >
          <div className="text-center mix-blend-difference pointer-events-auto px-4">
            <h1 className="text-5xl md:text-8xl lg:text-9xl font-bold tracking-tighter text-white uppercase leading-[0.9]">
              Eric <br className="md:hidden" />
              Dominici
            </h1>
            <div className="flex items-center justify-center gap-4 mt-6">
              <div
                aria-hidden="true"
                className="h-[1px] w-12 bg-brand-cyan hidden md:block"
              />
              <p className="text-lg md:text-2xl uppercase text-brand-cyan">
                <ScrambleText />
              </p>
              <div
                aria-hidden="true"
                className="h-[1px] w-12 bg-brand-cyan hidden md:block"
              />
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-4 md:gap-8 font-mono text-xs md:text-sm text-white/60 tracking-widest">
              {HERO_METRICS.map((metric) => (
                <span key={metric}>{metric}</span>
              ))}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="absolute top-[82vh] flex flex-col items-center gap-2 pointer-events-none mix-blend-difference"
          >
            <p className="font-mono text-xs text-white/50 uppercase tracking-widest">
              Desciende al laberinto
            </p>
            <div className="w-[1px] h-12 bg-gradient-to-b from-white/50 to-transparent" />
          </div>
        </section>

        {/* INVENTARIO DE ACTIVOS (Tech Specs) */}
        <section
          aria-labelledby="specs-heading"
          className="min-h-screen w-full relative pointer-events-auto bg-[#050505] py-24 md:py-32 z-20 border-y border-white/5"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-8 mb-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-white/10 pb-8">
              <div>
                <h2
                  id="specs-heading"
                  className="text-4xl md:text-7xl font-bold text-white uppercase tracking-tighter leading-none mb-2"
                >
                  Especificaciones
                  <br />
                  <span className="text-white/40 italic font-serif text-3xl md:text-6xl tracking-normal lowercase">
                    del sistema.
                  </span>
                </h2>
              </div>
              <p className="text-sm md:text-base text-white/60 font-mono mt-6 md:mt-0 max-w-sm text-left md:text-right border-l md:border-l-0 md:border-r border-brand-cyan/50 pl-4 md:pl-0 md:pr-4">
                Inventario de activos operativos, capacidades de ingeniería y
                validación formal.
              </p>
            </div>
          </div>

          <TechBento />
        </section>

        {/* CONSOLA DEL CREADOR */}
        <CreatorConsole />

        {/* TIMELINE HORIZONTAL */}
        <TimelineDOM />

        {/* ARCHIVO DE PROYECTOS */}
        <section
          aria-labelledby="archive-heading"
          className="w-full relative z-20 pointer-events-auto bg-black border-t border-white/10"
        >
          <ProjectArchive />
        </section>

        {/* ENSAYOS (Substack RSS con streaming Suspense) */}
        <Suspense fallback={<EssaysSkeleton />}>
          <Essays />
        </Suspense>

        {/* CONTACTO */}
        <ContactTerminal />
      </div>
    </main>
  );
}
