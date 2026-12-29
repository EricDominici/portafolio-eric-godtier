export interface BridgeNavigateOptions {
  href: string;
  navigate: (href: string) => void;
  isMobileOrReducedMotion: boolean;
  isDeepLink?: boolean;
  flightDurationMs?: number;
  onStartFlight?: () => void;
  onCancelFlight?: () => void;
}

export interface BridgeNavigationHandle {
  cancel: () => void;
  promise: Promise<'completed' | 'cancelled'>;
}

/**
 * Controlador imperativo de navegación A -> B (Santuario <-> Santuario o Meseta -> Santuario).
 * - En móvil (<768px), deep-link o prefers-reduced-motion: navega directo (<180ms crossfade CSS).
 * - En Desktop con WebGL2 activo: ejecuta un breve vuelo de cámara sin <ViewTransition>,
 *   cancelable al instante con Escape o Back del navegador.
 */
export function bridgeNavigate(
  options: BridgeNavigateOptions,
): BridgeNavigationHandle {
  const {
    href,
    navigate,
    isMobileOrReducedMotion,
    isDeepLink = false,
    flightDurationMs = 380,
    onStartFlight,
    onCancelFlight,
  } = options;

  if (isMobileOrReducedMotion || isDeepLink || flightDurationMs <= 0) {
    navigate(href);
    return {
      cancel: () => {},
      promise: Promise.resolve('completed'),
    };
  }

  let finished = false;
  let timerId: ReturnType<typeof setTimeout> | null = null;
  let resolvePromise: ((status: 'completed' | 'cancelled') => void) | null =
    null;

  const cleanup = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('popstate', onPopState);
    }
  };

  const cancel = () => {
    if (finished) return;
    finished = true;
    cleanup();
    onCancelFlight?.();
    resolvePromise?.('cancelled');
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      cancel();
    }
  };

  const onPopState = () => {
    cancel();
  };

  const promise = new Promise<'completed' | 'cancelled'>((resolve) => {
    resolvePromise = resolve;
    onStartFlight?.();

    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('popstate', onPopState);
    }

    timerId = setTimeout(() => {
      if (finished) return;
      finished = true;
      cleanup();
      navigate(href);
      resolve('completed');
    }, flightDurationMs);
  });

  return { cancel, promise };
}
