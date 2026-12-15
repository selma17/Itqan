// Hizb de chaque آية, calculé une fois par jeu de données de riwaya.
const cache = new WeakMap();

export const getHizbLookup = (rawData) => {
  if (!rawData) return null;
  if (!cache.has(rawData)) {
    const map = {};
    rawData.forEach(v => { map[`${v.sura_no}:${v.aya_no}`] = v.hizb; });
    cache.set(rawData, map);
  }
  return cache.get(rawData);
};

export const getVerseHizb = (rawData, surahNumber, verseNumber) =>
  getHizbLookup(rawData)?.[`${surahNumber}:${verseNumber}`] ?? null;
