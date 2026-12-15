import { stripHarakat } from '../../utils/arabicText';
// Libellés décrivant la source d'un test personnalisé, calculés depuis rawData.

export const buildSurahNames = (rawData) => {
  const names = {};
  rawData.forEach(verse => {
    if (!names[verse.sura_no]) names[verse.sura_no] = stripHarakat(verse.sura_name_ar);
  });
  return names;
};

export const getHizbLabel = (rawData, hizbNumber) => {
  const verses = rawData.filter(v => v.hizb === hizbNumber);
  if (verses.length === 0) return `حزب ${hizbNumber}`;

  const first = stripHarakat(verses[0].sura_name_ar);
  const last = stripHarakat(verses[verses.length - 1].sura_name_ar);
  return first === last ? first : `${first} - ${last}`;
};

// Nombre de versets et pages de début/fin d'un hizb (null si introuvable).
export const getHizbStats = (rawData, hizbNumber) => {
  const verses = rawData.filter(v => v.hizb === hizbNumber);
  if (verses.length === 0) return null;
  const pages = verses.map(v => parseInt(v.page, 10)).filter(Number.isFinite);
  return { verses: verses.length, startPage: Math.min(...pages), endPage: Math.max(...pages) };
};

export const getPageSurahs = (rawData, pageNumber) => [
  ...new Set(rawData.filter(v => parseInt(v.page, 10) === pageNumber).map(v => v.sura_name_ar)),
];

export const getPerformance = (percentage, colors) => {
  if (percentage >= 90) {
    return { title: 'ممتاز', message: 'أداء رائع! حفظك متقن بإذن الله', color: colors.success };
  }
  if (percentage >= 70) {
    return { title: 'جيد جداً', message: 'أداء جيد، استمر في المراجعة', color: colors.primary };
  }
  if (percentage >= 50) {
    return { title: 'جيد', message: 'تحتاج المزيد من المراجعة', color: colors.secondary };
  }
  return { title: 'استمر', message: 'راجع حفظك وحاول مرة أخرى', color: colors.error };
};
