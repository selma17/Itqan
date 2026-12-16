import { useCallback, useEffect, useRef, useState } from 'react';

// Chronomètre en secondes. Il démarre quand `running` devient vrai (par défaut au montage) ;
// stop() fige le compteur.
const useElapsedTimer = (running = true) => {
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef(null);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    const startTime = Date.now();
    intervalRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return stop;
  }, [running, stop]);

  return { elapsed, stop };
};

export default useElapsedTimer;
