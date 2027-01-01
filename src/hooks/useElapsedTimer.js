import { useCallback, useEffect, useRef, useState } from 'react';

// Chronomètre en secondes. Il démarre quand `running` devient vrai (par défaut au montage) ;
// stop() fige le compteur ;
// `running` faux met en pause, puis le compteur reprend où il en était.
const useElapsedTimer = (running = true) => {
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef(null);
  const elapsedRef = useRef(0);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    const startTime = Date.now() - elapsedRef.current * 1000;
    intervalRef.current = setInterval(() => {
      elapsedRef.current = Math.floor((Date.now() - startTime) / 1000);
      setElapsed(elapsedRef.current);
    }, 1000);
    return stop;
  }, [running, stop]);

  return { elapsed, stop };
};

export default useElapsedTimer;
