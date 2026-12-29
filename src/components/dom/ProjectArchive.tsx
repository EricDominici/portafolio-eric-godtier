'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  PROJECTS,
  PROJECT_CATEGORIES,
  type ProjectCategory,
} from '@/data/portfolio';

export default function ProjectArchive() {
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>('Todos');

  const filteredProjects =
    activeFilter === 'Todos'
      ? PROJECTS
      : PROJECTS.filter((project) => project.sector === activeFilter);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-24 md:py-32 relative z-10 font-mono">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 border-b border-white/20 pb-4 gap-4">
        <div>
          <h2
            id="archive-heading"
            className="text-3xl text-white uppercase tracking-tighter"
          >
            [ El Archivo ]
          </h2>
          <p className="text-white/55 text-sm mt-2">
            Registro de operaciones tácticas y despliegues técnicos (
            {filteredProjects.length} de {PROJECTS.length}).
          </p>
        </div>

        <div
          role="group"
          aria-label="Filtrar proyectos por sector"
          className="flex flex-wrap gap-2 justify-start md:justify-end"
        >
          {PROJECT_CATEGORIES.map((category) => {
            const isActive = activeFilter === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(category)}
                className={`text-xs px-3 py-1.5 border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan ${
                  isActive
                    ? 'border-brand-cyan text-brand-cyan bg-brand-cyan/10'
                    : 'border-white/15 text-white/55 hover:text-white hover:border-white/50'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto border border-white/10 bg-[#050505] p-1 shadow-2xl">
        <table className="w-full text-left text-sm text-brand-cyan/75 font-mono">
          <caption className="sr-only">
            Archivo de proyectos filtrados por sector
          </caption>
          <thead className="text-xs text-brand-magenta border-b border-white/20 bg-white/5 uppercase tracking-widest">
            <tr>
              <th scope="col" className="py-4 px-4 font-bold">
                [AÑO]
              </th>
              <th scope="col" className="py-4 px-4 font-bold">
                [SISTEMA / PROYECTO]
              </th>
              <th scope="col" className="py-4 px-4 font-bold">
                [ROL PRIMARIO]
              </th>
              <th scope="col" className="py-4 px-4 font-bold">
                [STACK / TECH]
              </th>
              <th scope="col" className="py-4 px-4 font-bold text-right">
                [IMPACTO CORE]
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredProjects.map((project, index) => (
              <motion.tr
                key={project.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.2) }}
                className="border-b border-white/5 hover:bg-brand-cyan/10 transition-colors group"
              >
                <td className="py-4 px-4 text-white/40 group-hover:text-white transition-colors">
                  {project.year}
                </td>
                <td className="py-4 px-4 text-white font-bold group-hover:text-brand-cyan transition-colors">
                  {project.name}
                </td>
                <td className="py-4 px-4 text-white/80">{project.role}</td>
                <td className="py-4 px-4 text-brand-magenta/75 group-hover:text-brand-magenta transition-colors">
                  {project.tech}
                </td>
                <td className="py-4 px-4 text-right text-brand-orange font-bold">
                  {project.impact}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {filteredProjects.length === 0 && (
          <div className="w-full text-center py-12 text-white/60 font-mono uppercase text-xs tracking-widest">
            No se encontraron proyectos en esta categoría.
          </div>
        )}
      </div>
    </div>
  );
}
