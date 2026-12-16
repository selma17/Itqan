// نطاق حفظي : les ahzab que l'utilisateur a mémorisés (réglage dans الإعدادات).
// La numérotation des 60 ahzab est la même dans toutes les riwayat : une seule valeur.
import { getJSON, setJSON, STORAGE_KEYS } from './storage';
import { recordError } from '../utils/errorReporting';

export const HIZB_COUNT = 60;

let cache = null;
const listeners = new Set();

const sanitize = (value) =>
  Array.isArray(value)
    ? [...new Set(value.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= HIZB_COUNT))].sort((a, b) => a - b)
    : [];

export const loadScope = async () => {
  if (cache) return cache;
  const value = await getJSON(STORAGE_KEYS.MEMORIZED_HIZBS);
  if (!cache) cache = sanitize(value);
  return cache;
};

export const saveScope = async (hizbs) => {
  cache = sanitize(hizbs);
  listeners.forEach(l => l(cache));
  try {
    await setJSON(STORAGE_KEYS.MEMORIZED_HIZBS, cache);
  } catch (e) {
    recordError(e, { source: 'saveScope' });
  }
  return cache;
};

export const subscribeScope = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
