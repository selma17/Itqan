import { useEffect, useMemo, useState } from 'react';
import { useQuran } from '../context/QuranContext';
import { getActions, getGharib, getRiwayaMap, getTafsir, getWaqfat } from '../data/tadabbur';
import { buildTadabbur, parseKey } from '../utils/tadabbur';
import { getHizbLookup } from '../utils/verseLookup';
import { loadTadabbur, subscribeTadabbur } from '../services/tadabburStore';

const SOURCES = { tafsir: getTafsir, gharib: getGharib, waqfat: getWaqfat, actions: getActions };

// Textes liés à la riwaya, construits une fois par jeu de données.
const cache = new WeakMap();
const getTexts = (riwaya, rawData, quranData) => {
  const map = getRiwayaMap(riwaya);
  if (!map) return null;
  if (!cache.has(rawData)) {
    cache.set(rawData, buildTadabbur(map, SOURCES, (rk) => quranData.getVerseText(...parseKey(rk)) ?? ''));
  }
  return cache.get(rawData);
};

// Ce que l'utilisateur a enregistré (خواطر، أعمال، آية اليوم، إشعار), tenu à jour ; null pendant la lecture.
export const useTadabburData = () => {
  const [data, setData] = useState(null);
  useEffect(() => {
    let alive = true;
    loadTadabbur().then(d => { if (alive) setData(d); });
    const unsubscribe = subscribeTadabbur(d => { if (alive) setData(d); });
    return () => { alive = false; unsubscribe(); };
  }, []);
  return data;
};

// Textes du tadabbur pour la riwaya des tests, et petites aides d'affichage.
// enabled : faux pour ne pas charger les textes.
const useTadabbur = (enabled = true) => {
  const { activeRiwaya, rawData, quranData } = useQuran();
  const data = useTadabburData();
  const texts = useMemo(
    () => (enabled && rawData && quranData ? getTexts(activeRiwaya, rawData, quranData) : null),
    [enabled, activeRiwaya, rawData, quranData]
  );

  return {
    data,
    texts,
    loading: !data || !texts,
    textOf: (rk) => quranData?.getVerseText(...parseKey(rk)) ?? '',
    refOf: (rk) => {
      const [s, a] = parseKey(rk);
      return `${quranData?.getSurahName(s) ?? ''} ${a}`;
    },
    hizbOf: (rk) => getHizbLookup(rawData)?.[rk] ?? null,
    pageOf: (rk) => {
      const [s, a] = parseKey(rk);
      return quranData?.versesDetailed?.[s]?.[a - 1]?.page ?? null;
    },
  };
};

export default useTadabbur;
