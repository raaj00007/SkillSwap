import { useEffect, useState } from 'react';

const DEFAULT_INTERVAL_MS = 30_000;

export function useLiveClock(intervalMs: number = DEFAULT_INTERVAL_MS): number {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const sync = () => setNowMs(Date.now());
    const timer = setInterval(sync, intervalMs);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') sync();
    };
    window.addEventListener('focus', sync);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', sync);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [intervalMs]);

  return nowMs;
}
