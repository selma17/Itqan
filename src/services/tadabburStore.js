// Ce que l'utilisateur garde du tadabbur, sur son téléphone seulement (@itqan_tadabbur).
// Commun aux riwayat : les clés hk suivent la numérotation de حفص (voir utils/tadabbur).
//
// {
//   v: 1,
//   notes: { [hk]: { text, at } },        → خاطرتي
//   acts: { [idAction]: { [jour]: ms } }, → « عملتُ بها », une fois par jour
//   seen: { [hk]: ms },                   → « تأمّلت »
//   day: { date, hk } | null,             → آية اليوم
//   shown: { [hk]: jour },                → آيات déjà proposées (60 jours)
//   plan: { [jour]: idAction },           → عمل اليوم, jours passés et 7 prochains jours
//   skipped: { date, ids } | null,        → actions changées aujourd'hui (« غيّر العمل »)
//   chosen: jour | null,                  → action du jour choisie par l'utilisateur
//   reminder: { on, h, m },               → إشعار, heure choisie par l'utilisateur
// }
import AsyncStorage from '@react-native-async-storage/async-storage';
import { diffDays, toDayKey } from '../utils/dates';
import { NO_REPEAT_DAYS } from '../utils/tadabbur';
import { recordError } from '../utils/errorReporting';

const VERSION = 1;
const KEY = '@itqan_tadabbur';
export const NOTE_MAX = 500;

const empty = () => ({
  v: VERSION, notes: {}, acts: {}, seen: {}, day: null, shown: {}, plan: {}, skipped: null, chosen: null,
  reminder: { on: false, h: null, m: null },
});

const isMap = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

const sanitize = (data) => {
  const base = empty();
  if (!isMap(data)) return base;
  ['notes', 'acts', 'seen', 'shown', 'plan'].forEach(k => { if (isMap(data[k])) base[k] = data[k]; });
  if (isMap(data.day) && data.day.hk) base.day = data.day;
  if (isMap(data.skipped) && Array.isArray(data.skipped.ids)) base.skipped = data.skipped;
  if (typeof data.chosen === 'string') base.chosen = data.chosen;
  if (isMap(data.reminder)) base.reminder = { ...base.reminder, ...data.reminder };
  return base;
};

let cache = null;
let queue = Promise.resolve();
const listeners = new Set();

export const subscribeTadabbur = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const loadTadabbur = async () => {
  if (cache) return cache;
  let data = null;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    data = raw ? JSON.parse(raw) : null;
  } catch (e) {
    recordError(e, { source: 'loadTadabbur' });
  }
  if (!cache) cache = sanitize(data);
  return cache;
};

// Modifications en série, comme progressStore : aucune n'en écrase une autre.
const mutate = (fn) => {
  const run = async () => {
    const current = await loadTadabbur();
    const next = fn(JSON.parse(JSON.stringify(current)));
    if (!next) return current;
    cache = next;
    listeners.forEach(l => l(next));
    try {
      await AsyncStorage.setItem(KEY, JSON.stringify(next));
    } catch (e) {
      recordError(e, { source: 'saveTadabbur' });
    }
    return next;
  };
  queue = queue.then(run, run);
  return queue;
};

// Texte vide : la خاطرة est supprimée.
export const saveNote = (hk, text) =>
  mutate((d) => {
    const value = (text || '').trim().slice(0, NOTE_MAX);
    if ((d.notes[hk]?.text || '') === value) return null;
    if (value) {
      d.notes[hk] = { text: value, at: Date.now() };
      d.seen[hk] = Date.now();
    } else delete d.notes[hk];
    return d;
  });

export const markSeen = (hk, on = true) =>
  mutate((d) => {
    if (on) d.seen[hk] = Date.now();
    else delete d.seen[hk];
    return d;
  });

export const markDone = (id, on = true) =>
  mutate((d) => {
    const today = toDayKey();
    const days = d.acts[id] || {};
    if (on) days[today] = Date.now();
    else delete days[today];
    if (Object.keys(days).length) d.acts[id] = days;
    else delete d.acts[id];
    return d;
  });

export const setDayVerse = (date, hk) =>
  mutate((d) => {
    if (d.day?.date === date) return null;
    d.day = { date, hk };
    d.shown[hk] = date;
    Object.keys(d.shown).forEach(k => { if (diffDays(d.shown[k], date) >= NO_REPEAT_DAYS) delete d.shown[k]; });
    return d;
  });

// change(data) → nouveau plan, ou null si rien ne change.
export const updatePlan = (change) =>
  mutate((d) => {
    const plan = change(d);
    if (!plan || JSON.stringify(plan) === JSON.stringify(d.plan)) return null;
    d.plan = plan;
    return d;
  });

// Action du jour choisie par l'utilisateur (« سأعمل بها »).
export const chooseAction = (id) =>
  mutate((d) => {
    const today = toDayKey();
    d.plan[today] = id;
    d.chosen = today;
    return d;
  });

// « غيّر العمل » : next(data, écartées) → id de la nouvelle action.
export const changeAction = (next) =>
  mutate((d) => {
    const today = toDayKey();
    const ids = [...(d.skipped?.date === today ? d.skipped.ids : []), d.plan[today]].filter(Boolean);
    const id = next(d, ids);
    if (!id) return null;
    d.skipped = { date: today, ids };
    d.plan[today] = id;
    d.chosen = null;
    return d;
  });

export const setReminder = (reminder) =>
  mutate((d) => {
    d.reminder = { ...d.reminder, ...reminder };
    return d;
  });

export const isDayDone = (data, today = toDayKey()) =>
  data.day?.date === today && !!data.seen[data.day.hk] && toDayKey(new Date(data.seen[data.day.hk])) === today;

export const _resetTadabburCache = () => {
  cache = null;
  queue = Promise.resolve();
};
