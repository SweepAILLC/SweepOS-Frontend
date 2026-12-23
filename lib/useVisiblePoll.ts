import { useEffect, useRef } from 'react';

/**
 * Runs `fn` once on mount and then every `intervalMs`, but only while the browser tab is
 * visible. A tick that falls while the tab is hidden is skipped and made up as soon as the
 * tab is shown again, so a background tab costs the API nothing and a returning user still
 * sees fresh data. `fn` may change between renders; the latest one is called.
 */
export function useVisiblePoll(fn: () => void | Promise<void>, intervalMs: number, enabled = true): void {
  const fnRef = useRef(fn);
  fnRef.current = fn;

  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;
    let missed = false;
    const run = () => void fnRef.current();
    run();
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') run();
      else missed = true;
    }, intervalMs);
    const onVisible = () => {
      if (document.visibilityState === 'visible' && missed) {
        missed = false;
        run();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [intervalMs, enabled]);
}
