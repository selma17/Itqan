import { useEffect, useMemo } from 'react';
import colors from '../../styles/colors';
import { useQuran } from '../../context/QuranContext';
import { setJSON, STORAGE_KEYS } from '../../services/storage';
import { formatDuration } from '../../utils/format';
import { buildSurahNames, getHizbLabel, getHizbStats, getPageSurahs, getPerformance } from './sourceInfo';

const useCustomResults = (navigation, route) => {
  const { rawData, quranData } = useQuran();
  const {
    score, errors, totalQuestions, duration,
    sourceType, selectedSurahs, pageRanges, selectedHizbs,
    mode, versesToRead, showSurahName,
  } = route.params;

  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  const performance = getPerformance(percentage, colors);

  // Paramètres permettant de relancer exactement le même test
  const testParams = {
    sourceType, selectedSurahs, pageRanges, selectedHizbs,
    mode, versesToRead, showSurahName,
    questionCount: totalQuestions,
  };

  // Sauvegarde dès l'arrivée sur l'écran de résultats
  useEffect(() => {
    setJSON(STORAGE_KEYS.LAST_TEST_PARAMS, testParams).catch(error =>
      console.error('Erreur lors de la sauvegarde des paramètres:', error)
    );
  }, [sourceType, selectedSurahs, pageRanges, selectedHizbs, mode, versesToRead, showSurahName, totalQuestions]);

  const surahNames = useMemo(() => buildSurahNames(rawData), [rawData]);
  const getSurahName = (number) => surahNames[number] || `سورة ${number}`;
  const getHizb = (number) => getHizbLabel(rawData, number);

  const MAX_LISTED = 5;

  // Lignes décrivant la source : une par sourate / plage / hizb, ou une seule ligne récapitulative.
  const getSourceRows = () => {
    if (sourceType === 'surahs') {
      if (selectedSurahs.length > MAX_LISTED) return [{ key: 'all', title: `${selectedSurahs.length} سور` }];
      return selectedSurahs.map(n => {
        const surah = quranData?.surahs.find(x => x.number === n);
        if (!surah) return { key: n, title: getSurahName(n) };
        return {
          key: n,
          title: surah.name,
          subtitle: `${surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} • الصفحة ${surah.page}`,
          tag: `${surah.verses} آية`,
        };
      });
    }

    if (sourceType === 'pages') {
      return pageRanges.map((range, index) => {
        const from = parseInt(range.from, 10);
        const to = parseInt(range.to, 10);
        const surahs = [...new Set([...getPageSurahs(rawData, from), ...getPageSurahs(rawData, to)])];
        return {
          key: index,
          title: `الصفحات ${from} - ${to}`,
          subtitle: surahs.join(' • '),
          tag: `${to - from + 1} صفحة`,
        };
      });
    }

    if (selectedHizbs.length > MAX_LISTED) return [{ key: 'all', title: `${selectedHizbs.length} أحزاب` }];
    return selectedHizbs.map(n => {
      const stats = getHizbStats(rawData, n);
      return {
        key: n,
        title: `حزب ${n}`,
        subtitle: stats ? `${getHizb(n)} • الصفحات ${stats.startPage} - ${stats.endPage}` : getHizb(n),
        tag: stats ? `${stats.verses} آية` : undefined,
      };
    });
  };

  return {
    score,
    errors,
    totalQuestions,
    versesToRead,
    percentage,
    performance,
    sourceRows: getSourceRows(),
    modeLabel: mode === 'sequential' ? 'متسلسل' : 'عشوائي',
    durationLabel: formatDuration(duration),
    // replace / popTo : pas d'écrans en double dans la pile, ni de retour vers le test terminé.
    retryTest: () => navigation.replace('CustomTest', testParams),
    newTest: () => navigation.popTo('CustomTestSetup'),
    backToTests: () => navigation.popTo('Tests'),
  };
};

export default useCustomResults;
