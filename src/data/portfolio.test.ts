import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ASSET_LEDGER,
  CERTIFICATIONS,
  FALLBACK_ESSAYS,
  HERO_METRICS,
  PROJECTS,
  PROJECT_CATEGORIES,
  SOCIAL_LINKS,
  TIMELINE_ERAS,
} from '@/data/portfolio';
import { createSeededRandom } from '@/lib/random';

describe('createSeededRandom', () => {
  it('es determinista para una misma semilla y produce valores en [0, 1)', () => {
    const r1 = createSeededRandom(42);
    const r2 = createSeededRandom(42);

    const seq1 = Array.from({ length: 20 }, () => r1());
    const seq2 = Array.from({ length: 20 }, () => r2());

    assert.deepEqual(seq1, seq2);
    for (const value of seq1) {
      assert.ok(value >= 0 && value < 1, `Valor fuera de rango: ${value}`);
    }
  });
});

describe('Invariantes de datos del portafolio', () => {
  it('mantiene IDs únicos en proyectos y sectores válidos', () => {
    const ids = new Set(PROJECTS.map((project) => project.id));
    assert.equal(ids.size, PROJECTS.length);

    for (const project of PROJECTS) {
      assert.ok(
        PROJECT_CATEGORIES.includes(project.sector),
        `Sector desconocido: ${project.sector}`,
      );
    }

    assert.ok(
      HERO_METRICS.some((metric) => metric.includes(String(PROJECTS.length))),
      'HERO_METRICS debe reflejar el conteo real de proyectos en archivo',
    );
  });

  it('apunta el enlace de GitHub al perfil real EricDominici', () => {
    const github = SOCIAL_LINKS.find((link) => link.label === 'GitHub');
    assert.ok(github, 'Debe existir enlace a GitHub');
    assert.equal(github.url, 'https://github.com/EricDominici');
  });

  it('contiene activos, timeline, certificaciones y fallbacks completos', () => {
    assert.ok(ASSET_LEDGER.length >= 4);
    assert.ok(TIMELINE_ERAS.length >= 4);
    assert.ok(CERTIFICATIONS.length >= 1);
    assert.ok(FALLBACK_ESSAYS.length >= 2);
  });
});
