import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ASSET_LEDGER,
  CONTACT_CHANNELS,
  INFLUENCES,
  PLATEAUS,
  RESONANCE_THREADS,
  WORKS,
  getFlagshipWorks,
  getInfluenceBySlug,
  getPendingItems,
  getResonancesForSlug,
  getVerifiedInfluences,
  getVerifiedWorks,
  getWorkBySlug,
} from '@/data/continuum';

describe('Invariantes de El Continuo (src/data/continuum.ts)', () => {
  it('mantiene slugs únicos en obras e influencias', () => {
    const workSlugs = new Set(WORKS.map((w) => w.slug));
    assert.equal(workSlugs.size, WORKS.length);

    const influenceSlugs = new Set(INFLUENCES.map((i) => i.slug));
    assert.equal(influenceSlugs.size, INFLUENCES.length);
  });

  it('filtra estrictamente registros pending para que nunca entren como verificados', () => {
    const verifiedWorks = getVerifiedWorks();
    assert.equal(verifiedWorks.length, 18);
    assert.ok(verifiedWorks.every((w) => w.status === 'verified'));

    // daily-intel y anit-cuantica deben existir como pending y no resolverse por getWorkBySlug
    assert.equal(getWorkBySlug('daily-intel'), undefined);
    assert.equal(getWorkBySlug('anit-cuantica'), undefined);
    assert.equal(getInfluenceBySlug('biblioteca-viva'), undefined);

    const pending = getPendingItems();
    assert.ok(pending.some((item) => item.slug === 'daily-intel'));
    assert.ok(pending.some((item) => item.slug === 'anit-cuantica'));
  });

  it('elimina freeCodeCamp de ASSET_LEDGER[1].validation', () => {
    const groupTwo = ASSET_LEDGER[1];
    assert.ok(groupTwo, 'Debe existir ASSET_LEDGER[1]');
    for (const entry of groupTwo.validation) {
      assert.ok(
        !entry.toLowerCase().includes('freecodecamp'),
        `ASSET_LEDGER[1].validation no debe incluir freeCodeCamp: ${entry}`,
      );
    }
  });

  it('contiene exactamente 4 mesetas, 4 obras bandera verificadas y canales reales', () => {
    assert.equal(PLATEAUS.length, 4);
    assert.equal(getFlagshipWorks().length, 4);
    assert.ok(getVerifiedInfluences().length >= 4);
    assert.ok(RESONANCE_THREADS.length >= 5);
    assert.ok(getResonancesForSlug('citizenaudit').length >= 1);
    assert.ok(
      CONTACT_CHANNELS.some(
        (c) => c.id === 'github' && c.href === 'https://github.com/EricDominici',
      ),
    );
  });
});
