'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ASSET_LEDGER } from '@/data/portfolio';

export default function TechBento() {
  const [expandedId, setExpandedId] = useState<string | null>(
    ASSET_LEDGER[0]?.id ?? null,
  );

  const toggleAccordion = (id: string) => {
    setExpandedId((current) => (current === id ? null : id));
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-8">
      <div className="flex flex-col border-t border-white/20">
        {ASSET_LEDGER.map((asset) => {
          const isExpanded = expandedId === asset.id;
          const panelId = `asset-panel-${asset.id}`;
          const buttonId = `asset-trigger-${asset.id}`;

          return (
            <div key={asset.id} className="border-b border-white/20">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isExpanded}
                aria-controls={panelId}
                onClick={() => toggleAccordion(asset.id)}
                className="w-full flex items-center justify-between py-6 md:py-8 text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan focus-visible:bg-white/5 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-4 md:gap-12">
                  <span
                    className={`font-mono text-xl md:text-3xl font-bold transition-colors ${
                      isExpanded
                        ? asset.color
                        : 'text-white/30 group-hover:text-white/60'
                    }`}
                  >
                    [{asset.id}]
                  </span>
                  <h3
                    className={`text-2xl md:text-5xl font-bold uppercase tracking-tighter transition-colors ${
                      isExpanded
                        ? 'text-white'
                        : 'text-white/65 group-hover:text-white'
                    }`}
                  >
                    {asset.title}
                  </h3>
                </div>
                <div
                  aria-hidden="true"
                  className="flex items-center justify-center w-12 h-12 shrink-0"
                >
                  <motion.div
                    animate={{ rotate: isExpanded ? 45 : 0 }}
                    className={`text-2xl font-mono transition-colors ${
                      isExpanded
                        ? asset.color
                        : 'text-white/40 group-hover:text-white'
                    }`}
                  >
                    +
                  </motion.div>
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pt-2 pb-12">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 border border-white/10 bg-black/50 backdrop-blur-sm p-6 md:p-8">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-widest text-white/45 mb-4 border-b border-white/10 pb-2">
                            [ Roles_Capaces ]
                          </p>
                          <ul className="flex flex-col gap-2">
                            {asset.roles.map((role) => (
                              <li
                                key={role}
                                className="text-sm font-sans text-white/90 flex items-start gap-2"
                              >
                                <span
                                  aria-hidden="true"
                                  className={`font-mono text-xs mt-0.5 ${asset.color}`}
                                >
                                  ›
                                </span>{' '}
                                {role}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-widest text-white/45 mb-4 border-b border-white/10 pb-2">
                            [ Stack_Operativo ]
                          </p>
                          <ul className="flex flex-col gap-2">
                            {asset.stack.map((item) => (
                              <li
                                key={item}
                                className="text-sm font-sans text-white/75 flex items-start gap-2"
                              >
                                <span
                                  aria-hidden="true"
                                  className="font-mono text-xs text-white/25 mt-0.5"
                                >
                                  -
                                </span>{' '}
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-widest text-white/45 mb-4 border-b border-white/10 pb-2">
                            [ Capacidades_Core ]
                          </p>
                          <ul className="flex flex-col gap-2">
                            {asset.capabilities.map((cap) => (
                              <li
                                key={cap}
                                className="text-sm font-sans text-white/90 flex items-start gap-2"
                              >
                                <span
                                  aria-hidden="true"
                                  className={`font-mono text-xs mt-0.5 ${asset.color}`}
                                >
                                  ›
                                </span>{' '}
                                {cap}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-widest text-white/45 mb-4 border-b border-white/10 pb-2">
                            [ Validación_Formal ]
                          </p>
                          <ul className="flex flex-col gap-3">
                            {asset.validation.map((val) => (
                              <li
                                key={val}
                                className="text-xs font-mono leading-relaxed text-white/65 flex items-start gap-2"
                              >
                                <span
                                  aria-hidden="true"
                                  className="text-white/25 mt-0.5"
                                >
                                  ■
                                </span>{' '}
                                {val}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
