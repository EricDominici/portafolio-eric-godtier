'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { TIMELINE_ERAS } from '@/data/portfolio';

export default function TimelineDOM() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const maxOffsetPercent =
    TIMELINE_ERAS.length > 1
      ? -((TIMELINE_ERAS.length - 1) / TIMELINE_ERAS.length) * 100
      : 0;
  const xTransform = useTransform(
    scrollYProgress,
    [0, 1],
    ['0%', `${maxOffsetPercent}%`],
  );

  return (
    <section
      ref={containerRef}
      aria-labelledby="timeline-heading"
      className="relative h-[300vh] md:h-[340vh] w-full bg-black z-20"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between py-10 md:py-14">
        <div className="px-6 md:px-24 shrink-0">
          <p className="text-brand-cyan font-mono tracking-widest uppercase text-xs md:text-sm mb-2">
            [ Crecimiento mediante la Disonancia ]
          </p>
          <h2
            id="timeline-heading"
            className="text-3xl md:text-5xl font-bold text-white uppercase tracking-tighter leading-[0.95]"
          >
            La Arquitectura
            <br />
            del Tiempo.
          </h2>
        </div>

        <div className="flex-1 flex items-center overflow-hidden">
          <motion.div
            style={{ x: xTransform }}
            className="flex w-[400vw] items-center"
          >
            {TIMELINE_ERAS.map((era) => (
              <article
                key={era.year}
                className="w-[100vw] flex flex-col justify-center px-6 md:px-24 flex-shrink-0"
              >
                <div
                  className={`relative border-l-4 ${era.borderColor} pl-6 md:pl-14 py-6 md:py-8 max-w-4xl group`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  />

                  <h3
                    className={`text-6xl sm:text-7xl md:text-8xl lg:text-9xl leading-none font-black tracking-tighter mb-3 md:mb-4 ${era.color} opacity-90`}
                  >
                    {era.year}
                  </h3>

                  <h4 className="text-2xl md:text-4xl font-serif text-white mb-3 md:mb-5 tracking-tight">
                    {era.title}
                  </h4>

                  <p className="text-base md:text-2xl text-white/70 font-serif leading-relaxed mb-5 md:mb-6 max-w-2xl">
                    {era.desc}
                  </p>

                  <div className="flex items-center gap-4">
                    <div
                      aria-hidden="true"
                      className="h-[1px] w-12 bg-brand-cyan/50"
                    />
                    <span className="font-mono text-xs md:text-sm text-brand-cyan tracking-widest uppercase">
                      {era.tech}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </motion.div>
        </div>

        <div className="px-6 md:px-24 shrink-0">
          <div aria-hidden="true" className="w-full h-[1px] bg-white/20">
            <motion.div
              style={{ scaleX: scrollYProgress, transformOrigin: 'left' }}
              className="h-full bg-brand-cyan"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
