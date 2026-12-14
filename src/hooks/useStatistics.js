// Résumé des statistiques de la riwaya des tests, pour la carte « إحصائياتي » des réglages.
import { useMemo } from 'react';
import { useQuran } from '../context/QuranContext';
import useProgress from './useProgress';
import {
  computeStreak, dailyBars, dueCount, periodSummary, splitMistakes, strongestHizb, weakestSurah,
} from '../utils/progressStats';

const useStatistics = () => {
  const { quranData } = useQuran();
  const { riwaya, progress } = useProgress();

  return useMemo(() => {
    if (!progress) return { ready: false, riwaya };
    const all = periodSummary(progress.days, 'all');
    const recent = periodSummary(progress.days, 'week');
    const lists = splitMistakes(progress.mistakes);
    const weak = weakestSurah(progress.surahs);
    return {
      ready: true,
      riwaya,
      empty: all.questions === 0,
      percentage: all.percentage,
      questions: all.questions,
      streak: computeStreak(progress.days),
      mistakes: lists.active.length,
      mastered: lists.mastered.length,
      due: dueCount(progress.mistakes),
      bars: dailyBars(progress.days, 14),
      // Évolution des 7 derniers jours par rapport aux 7 précédents.
      delta: recent.delta,
      strongest: strongestHizb(progress.hizbs),
      weakest: weak ? { ...weak, name: quranData?.getSurahName(weak.number) ?? '' } : null,
    };
  }, [progress, riwaya, quranData]);
};

export default useStatistics;
