import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyLedgerSabotage,
  createInitialLedgerState,
} from '@/components/frontier/ledgerEngine';

describe('frontier/ledgerEngine — ZeroLossLedger (3 sabotajes + idempotencia)', () => {
  it('inicializa 15 lotes deterministas con delta = 0 y checksums reproducibles', () => {
    const a = createInitialLedgerState();
    const b = createInitialLedgerState();
    assert.equal(a.batches.length, 15);
    assert.equal(a.delta, 0);
    assert.equal(a.totalCommitted, a.totalExpected);
    assert.deepEqual(
      a.batches.map((x) => x.checksum),
      b.batches.map((x) => x.checksum),
    );
  });

  it('resiste sabotaje 1 (encoding corrupto): aisla en cuarentena y mantiene delta = 0', () => {
    const initial = createInitialLedgerState();
    const next = applyLedgerSabotage(initial, 'encoding', 2);
    assert.equal(next.delta, 0);
    assert.equal(next.batches[2]?.status, 'quarantined');
    assert.ok((next.batches[2]?.quarantinedRecords ?? 0) > 0);
    assert.equal(next.totalCommitted, initial.totalExpected);
  });

  it('resiste sabotaje 2 (duplicado / 2ª corrida): idempotencia estricta con 0 registros duplicados', () => {
    const initial = createInitialLedgerState();
    const first = applyLedgerSabotage(initial, 'duplicate', 5);
    const second = applyLedgerSabotage(first, 'duplicate', 5);
    assert.equal(first.delta, 0);
    assert.equal(second.delta, 0);
    assert.equal(second.totalCommitted, initial.totalExpected);
    assert.equal(second.batches[5]?.replays, 2);
  });

  it('resiste sabotaje 3 (caída a mitad de transacción + replay desordenado): rollback atómico y delta = 0', () => {
    const initial = createInitialLedgerState();
    const s1 = applyLedgerSabotage(initial, 'mid-tx-drop', 14);
    const s2 = applyLedgerSabotage(s1, 'mid-tx-drop', 0);
    const s3 = applyLedgerSabotage(s2, 'encoding', 7);
    assert.equal(s3.delta, 0);
    assert.equal(s3.totalCommitted, initial.totalExpected);
    assert.equal(s3.sabotagesHandled, 3);
  });
});
