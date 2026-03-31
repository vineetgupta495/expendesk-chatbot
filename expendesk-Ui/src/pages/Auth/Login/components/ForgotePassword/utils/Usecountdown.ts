import { useState, useEffect } from "react";

export const useCountdown = (seconds: number) => {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    if (left <= 0) { setRunning(false); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, running]);

  const restart = () => { setLeft(seconds); setRunning(true); };
  return { left, expired: left <= 0, restart };
};