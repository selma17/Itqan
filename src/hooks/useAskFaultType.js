import { useCallback, useEffect, useState } from 'react';
import { getItem, setItem, STORAGE_KEYS } from '../services/storage';

// Préférence « اسألني عن نوع الخطأ أثناء الاختبار » (activée par défaut).
const useAskFaultType = () => {
  const [ask, setAsk] = useState(true);

  useEffect(() => {
    let alive = true;
    getItem(STORAGE_KEYS.ASK_FAULT_TYPE)
      .then(v => { if (alive && v === 'false') setAsk(false); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const update = useCallback((value) => {
    setAsk(value);
    setItem(STORAGE_KEYS.ASK_FAULT_TYPE, value ? 'true' : 'false').catch(() => {});
  }, []);

  return [ask, update];
};

export default useAskFaultType;
