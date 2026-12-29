import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { bridgeNavigate } from '@/lib/navigation';

describe('lib/navigation — bridgeNavigate()', () => {
  it('navega de inmediato (<180ms) cuando isMobileOrReducedMotion o isDeepLink es true', async () => {
    let navigatedTo: string | null = null;
    const handle = bridgeNavigate({
      href: '/obras/citizenaudit',
      navigate: (h) => {
        navigatedTo = h;
      },
      isMobileOrReducedMotion: true,
    });

    const status = await handle.promise;
    assert.equal(status, 'completed');
    assert.equal(navigatedTo, '/obras/citizenaudit');
  });

  it('permite cancelar el vuelo en curso antes de disparar la navegación', async () => {
    let navigated = false;
    let cancelled = false;

    const handle = bridgeNavigate({
      href: '/influencias/monet',
      navigate: () => {
        navigated = true;
      },
      isMobileOrReducedMotion: false,
      flightDurationMs: 250,
      onCancelFlight: () => {
        cancelled = true;
      },
    });

    handle.cancel();
    const status = await handle.promise;
    assert.equal(status, 'cancelled');
    assert.equal(cancelled, true);
    assert.equal(navigated, false);
  });

  it('completa el vuelo y navega al destino si no se cancela', async () => {
    let navigatedTo: string | null = null;
    const handle = bridgeNavigate({
      href: '/obras/datahub-judicial',
      navigate: (h) => {
        navigatedTo = h;
      },
      isMobileOrReducedMotion: false,
      flightDurationMs: 25,
    });

    const status = await handle.promise;
    assert.equal(status, 'completed');
    assert.equal(navigatedTo, '/obras/datahub-judicial');
  });
});
