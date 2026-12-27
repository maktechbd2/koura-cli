import { useEffect, useRef } from 'react';

const FOCUS_REFRESH_COOLDOWN_MS = 4000;

/**
 * Runs a silent background refresh on a calm interval only while the browser tab
 * is visible, prevents overlapping in-flight requests, and refreshes once when
 * the user returns to the tab.
 */
export default function useVisibilityPolling(
  callback,
  intervalMs,
  { enabled = true, refreshOnFocus = true } = {},
) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!enabled || !intervalMs || intervalMs <= 0) {
      return undefined;
    }

    let inFlight = false;
    let lastRunAt = Date.now();

    const run = async () => {
      if (inFlight) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      inFlight = true;
      lastRunAt = Date.now();
      try {
        await callbackRef.current();
      } finally {
        inFlight = false;
      }
    };

    const intervalId = setInterval(run, intervalMs);

    const handleVisibilityOrFocus = () => {
      if (!refreshOnFocus) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      if (Date.now() - lastRunAt < FOCUS_REFRESH_COOLDOWN_MS) return;
      run();
    };

    if (refreshOnFocus && typeof document !== 'undefined' && typeof window !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityOrFocus);
      window.addEventListener('focus', handleVisibilityOrFocus);
    }

    return () => {
      clearInterval(intervalId);
      if (refreshOnFocus && typeof document !== 'undefined' && typeof window !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
        window.removeEventListener('focus', handleVisibilityOrFocus);
      }
    };
  }, [enabled, intervalMs, refreshOnFocus]);
}
