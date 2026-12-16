// Suivi des المتشابهات de l'utilisateur, une clé AsyncStorage par riwaya
// (les groupes et la numérotation des آيات diffèrent d'une riwaya à l'autre).
// Clé séparée de @itqan_progress_<riwaya> : la progression des tests n'est pas touchée.
//
// {
//   v: 1,
//   groups: { [groupId]: {
//     step, due, mastered, lastReviewAt,   → même échelle de révision que أخطاؤك
//     wrongCount, firstAt, lastWrongAt,    → confusions (faute « متشابه » ou quiz raté)
//     starred,                             → ajouté par l'utilisateur
//     pairs: { 'آية:récitée>آية:confondue': nombre }  → confusions réelles
//   } },
//   notes: { [groupId]: 'ضابطي' },
//   seen: { groups: { [groupId]: ms }, verses: { 'آية': ms } }  → dernier passage dans le test
//     des متشابهات (rotation : on pose d'abord ce qui n'a jamais été posé, puis le plus ancien)
// }
// Un groupe est « suivi » (dans متشابهاتي) dès qu'il a une entrée.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addDays, toDayKey } from '../utils/dates';
import { applyCorrect, isDue, reviewIntervals } from '../utils/spacedRepetition';
import { loadReviewPace } from './reviewPace';
import { recordError } from '../utils/errorReporting';

const VERSION = 1;
const keyFor = (riwaya) => `@itqan_similar_${riwaya}`;
const NOTE_MAX = 300;

const empty = () => ({ v: VERSION, groups: {}, notes: {}, seen: { groups: {}, verses: {} } });

const sanitize = (data) => {
  const base = empty();
  if (!data || typeof data !== 'object') return base;
  if (data.groups && typeof data.groups === 'object') base.groups = data.groups;
  if (data.notes && typeof data.notes === 'object') base.notes = data.notes;
  if (data.seen && typeof data.seen === 'object') {
    base.seen = { groups: data.seen.groups || {}, verses: data.seen.verses || {} };
  }
  return base;
};

const cache = {};
const queues = {};
const listeners = new Set();

export const subscribeSimilar = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const loadSimilar = async (riwaya) => {
  await loadReviewPace();
  if (cache[riwaya]) return cache[riwaya];
  let data = null;
  try {
    const raw = await AsyncStorage.getItem(keyFor(riwaya));
    data = raw ? JSON.parse(raw) : null;
  } catch (e) {
    recordError(e, { source: 'loadSimilar', riwaya });
  }
  if (!cache[riwaya]) cache[riwaya] = sanitize(data);
  return cache[riwaya];
};

// Modifications en série, comme progressStore : aucune n'en écrase une autre.
const mutate = (riwaya, fn) => {
  const run = async () => {
    const current = await loadSimilar(riwaya);
    const next = fn(JSON.parse(JSON.stringify(current)));
    if (!next) return current;
    cache[riwaya] = next;
    listeners.forEach(l => l(riwaya, next));
    try {
      await AsyncStorage.setItem(keyFor(riwaya), JSON.stringify(next));
    } catch (e) {
      recordError(e, { source: 'saveSimilar', riwaya });
    }
    return next;
  };
  queues[riwaya] = (queues[riwaya] || Promise.resolve()).then(run, run);
  return queues[riwaya];
};

// Confusion : le groupe revient le lendemain, sur la première marche (même règle que أخطاؤك).
const applyConfusion = (entry, today, from, to) => {
  const pairs = { ...(entry?.pairs || {}) };
  if (from && to && from !== to) {
    const k = `${from}>${to}`;
    pairs[k] = (pairs[k] || 0) + 1;
  }
  return {
    ...(entry || {}),
    step: 0,
    due: addDays(today, reviewIntervals()[0]),
    mastered: false,
    wrongCount: (entry?.wrongCount ?? 0) + 1,
    firstAt: entry?.firstAt ?? today,
    lastWrongAt: today,
    lastReviewAt: entry?.lastReviewAt ?? null,
    starred: !!entry?.starred,
    pairs,
  };
};

// Faute « متشابه » dans un test : from = آية récitée, to = آية confondue (ou null : « لا أدري »).
export const recordConfusion = (riwaya, groupIds, { from, to = null }) =>
  mutate(riwaya, (d) => {
    const today = toDayKey();
    groupIds.forEach(id => { d.groups[id] = applyConfusion(d.groups[id], today, from, to); });
    return d;
  });

// Réponse au quiz pour un groupe. correct : toutes les questions du groupe réussies.
// Un groupe non suivi n'entre dans متشابهاتي que s'il est raté.
export const recordGroupResult = (riwaya, groupId, { correct, from = null, to = null }) =>
  mutate(riwaya, (d) => {
    const today = toDayKey();
    const entry = d.groups[groupId];
    if (correct) {
      if (!entry) return null;
      const next = applyCorrect(entry, today);
      if (next === entry) return null;
      d.groups[groupId] = next;
    } else {
      d.groups[groupId] = applyConfusion(entry, today, from, to);
    }
    return d;
  });

// Étoile : ajouter ou retirer un groupe de متشابهاتي. Ajouté, il est dû aujourd'hui.
export const toggleStar = (riwaya, groupId) =>
  mutate(riwaya, (d) => {
    const entry = d.groups[groupId];
    if (entry?.starred) {
      if (!entry.wrongCount) delete d.groups[groupId];
      else d.groups[groupId] = { ...entry, starred: false };
    } else if (entry) {
      d.groups[groupId] = { ...entry, starred: true };
    } else {
      const today = toDayKey();
      d.groups[groupId] = {
        step: 0, due: today, mastered: false, wrongCount: 0, firstAt: today,
        lastWrongAt: null, lastReviewAt: null, starred: true, pairs: {},
      };
    }
    return d;
  });

// Retirer un groupe de متشابهاتي (sa note est gardée).
export const untrackGroup = (riwaya, groupId) =>
  mutate(riwaya, (d) => {
    if (!d.groups[groupId]) return null;
    delete d.groups[groupId];
    return d;
  });

export const setNote = (riwaya, groupId, text) =>
  mutate(riwaya, (d) => {
    const value = (text || '').trim().slice(0, NOTE_MAX);
    if ((d.notes[groupId] || '') === value) return null;
    if (value) d.notes[groupId] = value;
    else delete d.notes[groupId];
    return d;
  });

// Test des متشابهات : groupes et آيات posés, dans l'ordre de la séance.
export const markSeen = (riwaya, items) =>
  mutate(riwaya, (d) => {
    const now = Date.now();
    items.forEach(({ groupId, key }, i) => {
      d.seen.groups[groupId] = now + i;
      d.seen.verses[key] = now + i;
    });
    return d;
  });

export const isGroupDue = (entry, today = toDayKey()) => isDue(entry, today);

export const _resetSimilarCache = () => {
  Object.keys(cache).forEach(k => delete cache[k]);
  Object.keys(queues).forEach(k => delete queues[k]);
};
