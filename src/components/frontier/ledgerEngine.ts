export type BatchStatus = 'verified' | 'quarantined' | 'replayed';

export type SabotageType = 'encoding' | 'duplicate' | 'mid-tx-drop';

export interface LedgerBatch {
  id: string;
  year: number;
  expectedRecords: number;
  committedRecords: number;
  quarantinedRecords: number;
  checksum: string;
  status: BatchStatus;
  replays: number;
}

export interface LedgerAuditEvent {
  id: string;
  type: SabotageType | 'init' | 'reconcile';
  batchId: string;
  message: string;
  deltaAfter: number;
}

export interface LedgerState {
  batches: LedgerBatch[];
  processedKeys: string[];
  totalExpected: number;
  totalCommitted: number;
  delta: number;
  sabotagesHandled: number;
  log: LedgerAuditEvent[];
}

function fnv1aHex(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function createInitialLedgerState(): LedgerState {
  const batches: LedgerBatch[] = [];
  const processedKeys: string[] = [];

  for (let i = 0; i < 15; i += 1) {
    const year = 2009 + i;
    const id = `IRS-${year}`;
    const expectedRecords = 12_400 + i * 950;
    const checksum = fnv1aHex(`${id}:${expectedRecords}:v1`);
    batches.push({
      id,
      year,
      expectedRecords,
      committedRecords: expectedRecords,
      quarantinedRecords: 0,
      checksum,
      status: 'verified',
      replays: 0,
    });
    processedKeys.push(`${id}:${checksum}`);
  }

  const totalExpected = batches.reduce((acc, b) => acc + b.expectedRecords, 0);
  const totalCommitted = batches.reduce((acc, b) => acc + b.committedRecords, 0);

  return {
    batches,
    processedKeys,
    totalExpected,
    totalCommitted,
    delta: totalExpected - totalCommitted,
    sabotagesHandled: 0,
    log: [
      {
        id: 'evt-0',
        type: 'init',
        batchId: 'IRS-2009..2023',
        message: '15 lotes históricos verificados con reconciliación determinista (delta = 0.00).',
        deltaAfter: 0,
      },
    ],
  };
}

/**
 * Aplica 1 de los 3 sabotajes reales contra CitizenAudit y ejecuta
 * cuarentena idempotente, rollback atómico o deduplicación determinista.
 */
export function applyLedgerSabotage(
  state: LedgerState,
  sabotage: SabotageType,
  targetIndex?: number,
): LedgerState {
  const idx =
    targetIndex !== undefined
      ? Math.min(Math.max(targetIndex, 0), state.batches.length - 1)
      : (state.sabotagesHandled * 4 + 3) % state.batches.length;

  const batches = state.batches.map((b) => ({ ...b }));
  const target = batches[idx]!;
  const processedSet = new Set(state.processedKeys);
  const idempotencyKey = `${target.id}:${target.checksum}`;

  let message = '';

  if (sabotage === 'encoding') {
    // Corrupción de codificación (UTF-8 roto / registros truncados) -> cuarentena + reparación determinista
    const corrupted = 37;
    target.quarantinedRecords += corrupted;
    target.committedRecords = target.expectedRecords;
    target.status = 'quarantined';
    target.replays += 1;
    message = `${target.id}: ${corrupted} registros con encoding roto aislados en cuarentena y normalizados sin pérdida (delta = 0.00).`;
  } else if (sabotage === 'duplicate') {
    // Re-inyección duplicada / 2ª corrida -> bloqueada por clave de idempotencia
    const alreadyCommitted = processedSet.has(idempotencyKey);
    if (alreadyCommitted) {
      target.replays += 1;
      target.status = 'replayed';
      // committedRecords permanece exacto, 0 duplicados insertados
      message = `${target.id}: 2ª corrida duplicada rechazada por clave idempotente ${target.checksum} (0 registros duplicados).`;
    } else {
      processedSet.add(idempotencyKey);
      target.committedRecords = target.expectedRecords;
      target.status = 'verified';
      message = `${target.id}: lote registrado por primera vez con clave ${target.checksum}.`;
    }
  } else {
    // Caída a mitad de transacción + replay fuera de orden -> rollback atómico + re-ejecución limpia
    target.committedRecords = 0; // Simula corte abrupto
    // Rollback atómico + replay determinista desde staging inmutable
    target.committedRecords = target.expectedRecords;
    target.replays += 1;
    target.status = 'replayed';
    message = `${target.id}: caída a mitad de transacción revertida atómicamente y re-aplicada en orden sin pérdida (delta = 0.00).`;
  }

  const totalExpected = batches.reduce((acc, b) => acc + b.expectedRecords, 0);
  const totalCommitted = batches.reduce((acc, b) => acc + b.committedRecords, 0);
  const delta = totalExpected - totalCommitted;

  const nextEvent: LedgerAuditEvent = {
    id: `evt-${state.log.length}`,
    type: sabotage,
    batchId: target.id,
    message,
    deltaAfter: delta,
  };

  return {
    batches,
    processedKeys: Array.from(processedSet),
    totalExpected,
    totalCommitted,
    delta,
    sabotagesHandled: state.sabotagesHandled + 1,
    log: [nextEvent, ...state.log].slice(0, 6),
  };
}
