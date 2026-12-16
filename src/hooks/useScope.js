import { useEffect, useMemo, useState } from 'react';
import { loadScope, subscribeScope } from '../services/scopeStore';

// نطاق حفظي, tenu à jour : { hizbs: [n…], set: Set, loading }.
const useScope = () => {
  const [hizbs, setHizbs] = useState(null);

  useEffect(() => {
    let alive = true;
    loadScope().then(h => { if (alive) setHizbs(h); });
    const unsubscribe = subscribeScope(h => { if (alive) setHizbs(h); });
    return () => { alive = false; unsubscribe(); };
  }, []);

  const set = useMemo(() => new Set(hizbs || []), [hizbs]);
  return { hizbs: hizbs || [], set, loading: hizbs === null };
};

export default useScope;
