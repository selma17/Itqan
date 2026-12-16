import { useEffect, useMemo, useState } from 'react';
import { useQuran } from '../context/QuranContext';
import { loadScope, subscribeScope } from '../services/scopeStore';

// نطاق حفظي de la رواية des tests, tenu à jour : { riwaya, hizbs: [n…], set: Set, loading }.
const useScope = () => {
  const { activeRiwaya } = useQuran();
  const [state, setState] = useState({ riwaya: null, hizbs: null });

  useEffect(() => {
    let alive = true;
    loadScope(activeRiwaya).then(h => { if (alive) setState({ riwaya: activeRiwaya, hizbs: h }); });
    const unsubscribe = subscribeScope((riwaya, h) => {
      if (alive && riwaya === activeRiwaya) setState({ riwaya, hizbs: h });
    });
    return () => { alive = false; unsubscribe(); };
  }, [activeRiwaya]);

  const ready = state.riwaya === activeRiwaya && state.hizbs !== null;
  const hizbs = ready ? state.hizbs : [];
  const set = useMemo(() => new Set(hizbs), [hizbs]);
  return { riwaya: activeRiwaya, hizbs, set, loading: !ready };
};

export default useScope;
