// Progression de l'utilisateur, une clé AsyncStorage par riwaya
// (la numérotation des آيات diffère d'une riwaya à l'autre).
//
// On garde des agrégats, pas un journal de chaque réponse : la taille reste bornée
// (Android limite une valeur AsyncStorage à ~2 Mo).
//
// {
//   v: 1,
//   tests:   nombre de tests (avec au moins une réponse),
//   days:    { 'YYYY-MM-DD': [questions, correctes] }   → activité, courbe, série de jours
//   surahs:  { [n]: [questions, correctes] }            → سور à travailler
//   hizbs:   { [n]: [questions, correctes] }            → carte des أحزاب
//   faults:  { [typeId]: nombre }                       → répartition des types de fautes
//   mistakes:{ 'sourate:آية': entrée de révision }      → أخطاؤك (voir spacedRepetition)
// }
//
// Les réponses d'une séance de révision comptent dans l'activité (days) mais pas
// dans les sourates / ahzab : on n'y pose que des آيات faibles, cela fausserait la carte.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { toDayKey } from '../utils/dates';
import { applyCorrect, applyWrong } from '../utils/spacedRepetition';
import { recordError } from '../utils/errorReporting';
import { loadReviewPace } from './reviewPace';

const VERSION = 1;
const keyFor = (riwaya) => `@itqan_progress_${riwaya}`;

export const mistakeKey = (surahNumber, verseNumber) => `${surahNumber}:${verseNumber}`;

const emptyProgress = () => ({ v: VERSION, tests: 0, days: {}, surahs: {}, hizbs: {}, faults: {}, mistakes: {} });

// Données lues : on complète les champs manquants plutôt que de tout perdre.
const sanitize = (data) => {
  const base = emptyProgress();
  if (!data || typeof data !== 'object') return base;
  for (const k of Object.keys(base)) {
    if (data[k] !== undefined && typeof data[k] === typeof base[k]) base[k] = data[k];
  }
  return base;
};

const cache = {};          // riwaya → progression en mémoire
const queues = {};         // riwaya → promesse de la dernière écriture (écritures en série)
const listeners = new Set();

export const subscribeProgress = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const loadProgress = async (riwaya) => {
  await loadReviewPace();
  if (cache[riwaya]) return cache[riwaya];
  let data = null;
  try {
    const raw = await AsyncStorage.getItem(keyFor(riwaya));
    data = raw ? JSON.parse(raw) : null;
  } catch (e) {
    recordError(e, { source: 'loadProgress', riwaya });
  }
  // Une autre lecture a pu remplir le cache pendant l'attente.
  if (!cache[riwaya]) cache[riwaya] = sanitize(data);
  return cache[riwaya];
};

// Applique fn(copie) puis enregistre. Les modifications d'une même riwaya
// passent une par une, dans l'ordre d'appel : aucune ne peut en écraser une autre.
const mutate = (riwaya, fn) => {
  const run = async () => {
    const current = await loadProgress(riwaya);
    const next = fn(JSON.parse(JSON.stringify(current)));
    if (!next) return current;
    cache[riwaya] = next;
    listeners.forEach(l => l(riwaya, next));
    try {
      await AsyncStorage.setItem(keyFor(riwaya), JSON.stringify(next));
    } catch (e) {
      recordError(e, { source: 'saveProgress', riwaya });
    }
    return next;
  };
  queues[riwaya] = (queues[riwaya] || Promise.resolve()).then(run, run);
  return queues[riwaya];
};

const bump = (map, key, correct) => {
  const [q, ok] = map[key] || [0, 0];
  map[key] = [q + 1, ok + (correct ? 1 : 0)];
};

// Une réponse donnée dans un test ou une révision.
// prompt  : آية posée { surahNumber, verseNumber, hizb }
// stumble : آية où l'on a trébuché (faute seulement) { surahNumber, verseNumber }
// type    : id de FAULT_TYPES ou null ; review : séance de révision
// covered : آيات récitées correctement pendant la question (la posée comprise) ;
// chacune avance d'une marche dans أخطاؤك si elle y est due. Par défaut : la posée.
export const recordAnswer = (riwaya, { prompt, stumble, correct, type = null, review = false, firstOfTest = false, covered = null }) =>
  mutate(riwaya, (p) => {
    const today = toDayKey();
    if (firstOfTest) p.tests += 1;
    bump(p.days, today, correct);
    if (!review) {
      bump(p.surahs, prompt.surahNumber, correct);
      if (prompt.hizb) bump(p.hizbs, prompt.hizb, correct);
    }

    if (correct) {
      const verses = covered && covered.length ? covered : [prompt];
      new Set(verses.map(v => mistakeKey(v.surahNumber, v.verseNumber))).forEach(key => {
        if (p.mistakes[key]) p.mistakes[key] = applyCorrect(p.mistakes[key], today);
      });
    } else {
      const target = stumble || prompt;
      const key = mistakeKey(target.surahNumber, target.verseNumber);
      p.mistakes[key] = applyWrong(p.mistakes[key], { s: target.surahNumber, a: target.verseNumber, today, type });
      if (type) p.faults[type] = (p.faults[type] || 0) + 1;
    }
    return p;
  });

// Type ajouté ou changé après coup (écran des résultats).
export const setMistakeType = (riwaya, key, previousType, type) =>
  mutate(riwaya, (p) => {
    if (previousType === type) return null;
    if (previousType && p.faults[previousType]) p.faults[previousType] -= 1;
    if (type) p.faults[type] = (p.faults[type] || 0) + 1;
    if (p.mistakes[key]) p.mistakes[key].type = type;
    return p;
  });

// Retire une آية de أخطاؤك (choix de l'utilisateur).
export const removeMistake = (riwaya, key) =>
  mutate(riwaya, (p) => {
    if (!p.mistakes[key]) return null;
    delete p.mistakes[key];
    return p;
  });

// Pour les tests : vide le cache mémoire.
export const _resetProgressCache = () => {
  Object.keys(cache).forEach(k => delete cache[k]);
  Object.keys(queues).forEach(k => delete queues[k]);
};
