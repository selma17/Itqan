import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { toDayKey } from '../utils/dates';

// Jour local « YYYY-MM-DD », mis à jour quand l'app revient au premier plan.
const useToday = () => {
  const [today, setToday] = useState(toDayKey);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(toDayKey());
    });
    return () => sub.remove();
  }, []);
  return today;
};

export default useToday;
