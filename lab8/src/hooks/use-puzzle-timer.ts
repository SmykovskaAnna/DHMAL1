import { useEffect, useState } from 'react';

export function usePuzzleTimer(limit: number) {
  const [deadline, setDeadline] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(limit);

  useEffect(() => {
    if (deadline === null) return;

    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) clearInterval(timer);
    }, 100);

    return () => clearInterval(timer);
  }, [deadline]);

  function start() {
    setSeconds(limit);
    setDeadline(Date.now() + limit * 1000);
  }

  function stop() {
    setDeadline(null);
  }

  function hasExpired() {
    return deadline !== null && Date.now() >= deadline;
  }

  return { seconds, expired: seconds === 0, start, stop, hasExpired };
}