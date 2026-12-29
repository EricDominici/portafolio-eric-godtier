'use client';

import { motion } from 'framer-motion';
import { CERTIFICATIONS, SOCIAL_LINKS } from '@/data/portfolio';

export default function ContactTerminal() {
  return (
    <section
      aria-labelledby="contact-heading"
      className="relative min-h-screen w-full bg-[#030303] z-20 pointer-events-auto flex flex-col justify-center items-center overflow-hidden border-t border-white/10 p-6 md:p-24"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 opacity-10"
        style={{
          backgroundImage:
            'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col gap-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <p className="text-brand-magenta font-mono text-sm tracking-[0.3em] uppercase mb-4">
            [ El Vínculo No Desechable ]
          </p>
          <h2
            id="contact-heading"
            className="text-5xl md:text-8xl font-black text-white tracking-tighter mix-blend-difference"
          >
            CONTACTO.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
          {SOCIAL_LINKS.map((link, index) => {
            const isMailto = link.url.startsWith('mailto:');
            return (
              <motion.a
                key={link.label}
                href={link.url}
                target={isMailto ? undefined : '_blank'}
                rel={isMailto ? undefined : 'noopener noreferrer'}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                viewport={{ once: true }}
                className="group flex flex-col items-center justify-center p-8 border border-white/10 bg-black/50 backdrop-blur-md transition-all duration-300 hover:bg-white/5 hover:border-white/30 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan"
              >
                <span className="text-white/35 font-mono text-xs mb-4">
                  {`// ${link.label.toUpperCase()}`}
                </span>
                <span
                  className={`text-2xl md:text-3xl font-bold text-white transition-colors duration-300 ${link.color}`}
                >
                  {link.label}
                </span>
              </motion.a>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="w-full mt-8"
        >
          <div className="flex items-center gap-4 mb-8">
            <div aria-hidden="true" className="h-[1px] bg-white/20 flex-grow" />
            <p className="text-white/50 font-mono text-xs tracking-widest uppercase">
              Validación Formal
            </p>
            <div aria-hidden="true" className="h-[1px] bg-white/20 flex-grow" />
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            {CERTIFICATIONS.map((cert) => (
              <a
                key={cert.url}
                href={cert.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-4 py-3 border border-white/10 rounded-full bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan"
              >
                <div
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-brand-cyan group-hover:bg-brand-magenta transition-colors shadow-[0_0_8px_rgba(0,255,255,0.5)]"
                />
                <div className="flex flex-col">
                  <span className="text-white text-sm font-medium">
                    {cert.name}
                  </span>
                  <span className="text-white/45 text-xs font-mono">
                    {cert.issuer}
                  </span>
                </div>
              </a>
            ))}
            <div className="flex items-center gap-3 px-4 py-3 border border-white/10 rounded-full bg-transparent">
              <span className="text-white/50 text-xs font-mono italic">
                + Más certificaciones en LinkedIn
              </span>
            </div>
          </div>
        </motion.div>

        <footer className="w-full pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-white/40">
          <span>© 2026 Eric Dominici</span>
          <span>Next.js 16 · TypeScript · WebGL</span>
        </footer>
      </div>
    </section>
  );
}
