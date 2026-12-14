import { useEffect, useState } from 'react';
import { useQuran } from '../context/QuranContext';
import { loadProgress, subscribeProgress } from '../services/progressStore';

// Progression de la riwaya des tests (celle choisie dans les réglages), tenue à jour.
const useProgress = () => {
  const { activeRiwaya } = useQuran();
  const [state, setState] = useState({ riwaya: null, progress: null });

  useEffect(() => {
    let alive = true;
    loadProgress(activeRiwaya).then(p => { if (alive) setState({ riwaya: activeRiwaya, progress: p }); });
    const unsubscribe = subscribeProgress((riwaya, p) => {
      if (alive && riwaya === activeRiwaya) setState({ riwaya, progress: p });
    });
    return () => { alive = false; unsubscribe(); };
  }, [activeRiwaya]);

  const ready = state.riwaya === activeRiwaya && !!state.progress;
  return { riwaya: activeRiwaya, progress: ready ? state.progress : null, loading: !ready };
};

export default useProgress;
