'use client';

import { motion } from 'framer-motion';
import { SUBSTACK_HOME_URL, type Essay } from '@/data/portfolio';

interface EssaysClientProps {
  posts: Essay[];
  source: 'live' | 'fallback';
}

export function EssaysSkeleton() {
  return (
    <section
      aria-label="Cargando ensayos"
      className="min-h-screen w-full bg-black flex flex-col items-center justify-center py-28 px-4 relative z-20 border-t border-white/10"
    >
      <div className="max-w-3xl w-full mx-auto space-y-12">
        <div className="space-y-4 text-center">
          <div className="h-4 w-48 mx-auto bg-white/10 animate-pulse" />
          <div className="h-12 w-80 mx-auto bg-white/10 animate-pulse" />
        </div>
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="border-l-2 border-white/15 pl-8 space-y-3 animate-pulse"
          >
            <div className="h-3 w-32 bg-white/10" />
            <div className="h-7 w-2/3 bg-white/15" />
            <div className="h-4 w-full bg-white/10" />
            <div className="h-4 w-5/6 bg-white/10" />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function EssaysClient({ posts, source }: EssaysClientProps) {
  return (
    <motion.section
      aria-labelledby="essays-heading"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.9 }}
      viewport={{ once: true, margin: '-120px' }}
      className="min-h-screen w-full bg-black flex flex-col items-center justify-center py-28 md:py-32 px-4 relative z-20 pointer-events-auto border-t border-white/10"
    >
      <div className="max-w-3xl w-full mx-auto text-center space-y-20">
        <div className="space-y-6">
          <p className="text-brand-cyan font-mono text-sm tracking-widest uppercase">
            [ Corriente de Consciencia ]
          </p>
          <h2
            id="essays-heading"
            className="text-4xl md:text-6xl font-serif text-white tracking-tight"
          >
            Transmisiones desde el
            <br />
            <span className="text-brand-orange italic">Substack.</span>
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href={SUBSTACK_HOME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-brand-magenta hover:text-white font-mono text-sm uppercase tracking-widest transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-magenta"
            >
              [ Suscribirse a la red ]
            </a>
            {source === 'fallback' && (
              <span className="font-mono text-[11px] uppercase tracking-widest text-white/45 border border-white/15 px-2.5 py-0.5">
                Archivo local
              </span>
            )}
          </div>
        </div>

        <div className="space-y-12 text-left">
          {posts.map((post) => (
            <a
              key={`${post.link}-${post.title}`}
              href={post.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-cyan"
            >
              <article className="border-l-2 border-white/20 pl-6 md:pl-8 group-hover:border-brand-cyan transition-colors duration-300">
                <span className="text-brand-cyan/70 font-mono text-xs mb-2 block">
                  {post.pubDate}
                </span>
                <h3 className="text-2xl text-white font-bold mb-3 group-hover:text-brand-cyan transition-colors">
                  {post.title}
                </h3>
                <p className="text-lg md:text-xl text-white/65 leading-relaxed font-serif line-clamp-3">
                  {post.contentSnippet}
                </p>
                <span className="text-brand-cyan font-mono text-xs mt-4 inline-block opacity-70 group-hover:opacity-100 transition-opacity">
                  LEER MÁS {'->'}
                </span>
              </article>
            </a>
          ))}

          {posts.length === 0 && (
            <p className="text-white/50 font-mono text-center text-sm">
              No se encontraron ensayos publicados por el momento.
            </p>
          )}
        </div>
      </div>
    </motion.section>
  );
}
