// نطاق حفظي : les ahzab que l'utilisateur a mémorisés, un réglage par رواية
// (on ne mémorise pas forcément la même partie dans chaque رواية).
import { getJSON, setJSON, STORAGE_KEYS } from './storage';
import { recordError } from '../utils/errorReporting';

export const HIZB_COUNT = 60;

const cache = {};
const listeners = new Set();
const keyOf = (riwaya) => `${STORAGE_KEYS.MEMORIZED_HIZBS}_${riwaya}`;

const sanitize = (value) =>
  Array.isArray(value)
    ? [...new Set(value.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= HIZB_COUNT))].sort((a, b) => a - b)
    : [];

export const loadScope = async (riwaya) => {
  if (cache[riwaya]) return cache[riwaya];
  const value = await getJSON(keyOf(riwaya));
  if (!cache[riwaya]) cache[riwaya] = sanitize(value);
  return cache[riwaya];
};

export const saveScope = async (riwaya, hizbs) => {
  cache[riwaya] = sanitize(hizbs);
  listeners.forEach(l => l(riwaya, cache[riwaya]));
  try {
    await setJSON(keyOf(riwaya), cache[riwaya]);
  } catch (e) {
    recordError(e, { source: 'saveScope' });
  }
  return cache[riwaya];
};

export const subscribeScope = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
