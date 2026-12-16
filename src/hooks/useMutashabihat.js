import { useEffect, useMemo, useState } from 'react';
import { useQuran } from '../context/QuranContext';
import { MUTASHABIHAT_FILES } from '../data/mutashabihat';
import { buildIndex, buildQuestion, markDifferences } from '../utils/mutashabihat';
import { getHizbLookup } from '../utils/verseLookup';
import { loadSimilar, subscribeSimilar } from '../services/similarStore';

// Index des groupes, construit une fois par jeu de données de riwaya.
const indexCache = new WeakMap();

export const getMutashabihatIndex = (riwaya, rawData) => {
  if (!rawData) return null;
  if (!indexCache.has(rawData)) {
    const hizbs = getHizbLookup(rawData);
    const index = buildIndex(MUTASHABIHAT_FILES[riwaya], (s, a) => hizbs[`${s}:${a}`] !== undefined);
    indexCache.set(rawData, index);
  }
  return indexCache.get(rawData);
};

// Mots qui diffèrent, calculés une fois par groupe (cache lié à l'index de la riwaya).
const markedCache = new WeakMap();
const getMarked = (index, group, textOf) => {
  if (!markedCache.has(index)) markedCache.set(index, new Map());
  const cache = markedCache.get(index);
  if (!cache.has(group.id)) {
    cache.set(group.id, markDifferences(group.verses.map(v => ({ key: v.key, text: textOf(v.key) }))));
  }
  return cache.get(group.id);
};

// Vrai si au moins une آية du groupe donne une question de quiz (sinon le groupe ne peut
// pas être révisé : il ne compte pas dans « مراجعة اليوم »).
const quizCache = new WeakMap();
const getQuizzable = (index, group, textOf) => {
  if (!quizCache.has(index)) quizCache.set(index, new Map());
  const cache = quizCache.get(index);
  if (!cache.has(group.id)) {
    const vs = group.verses.map(v => ({ key: v.key, text: textOf(v.key) }));
    cache.set(group.id, vs.some(t => buildQuestion(t, vs.filter(o => o.key !== t.key))));
  }
  return cache.get(group.id);
};

// Groupes de la riwaya des tests, suivi de l'utilisateur et petites aides d'affichage.
const useMutashabihat = () => {
  const { activeRiwaya, rawData, quranData } = useQuran();
  const index = useMemo(() => getMutashabihatIndex(activeRiwaya, rawData), [activeRiwaya, rawData]);
  const [state, setState] = useState({ riwaya: null, data: null });

  useEffect(() => {
    let alive = true;
    loadSimilar(activeRiwaya).then(d => { if (alive) setState({ riwaya: activeRiwaya, data: d }); });
    const unsubscribe = subscribeSimilar((riwaya, d) => {
      if (alive && riwaya === activeRiwaya) setState({ riwaya, data: d });
    });
    return () => { alive = false; unsubscribe(); };
  }, [activeRiwaya]);

  const hizbLookup = useMemo(() => getHizbLookup(rawData), [rawData]);
  const ready = !!index && !!quranData && state.riwaya === activeRiwaya && !!state.data;

  const textOf = (key) => {
    const [s, a] = key.split(':').map(Number);
    return quranData?.getVerseText(s, a) ?? '';
  };

  return {
    riwaya: activeRiwaya,
    index,
    data: ready ? state.data : null,
    loading: !ready,
    textOf,
    // [{ key, words: [{ t, diff }] }] dans l'ordre des آيات du groupe.
    markedOf: (group) => (index && quranData ? getMarked(index, group, textOf) : []),
    quizzable: (group) => (index && quranData ? getQuizzable(index, group, textOf) : false),
    hizbOf: (key) => hizbLookup?.[key] ?? null,
    surahName: (s) => quranData?.getSurahName(s) ?? '',
  };
};

export default useMutashabihat;
