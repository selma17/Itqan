import { useMemo } from 'react';
import { useQuran } from '../context/QuranContext';

// Options pour BottomSheetSelect : sourates et hizbs.
// Les sourates viennent de la riwaya active (useQuran) : le nombre de versets
// diffère selon la riwaya (ex. Al-Baqara : 285 en Qaloon, 286 en Hafs).
export const buildSurahOptions = (quranData) =>
  (quranData?.surahs ?? []).map(surah => ({
    value: surah.number,
    label: surah.name,
    badge: surah.number,
    sub: `${surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} · ${surah.verses} آية`,
    meta: `ص ${surah.page}`,
  }));

export const useSurahOptions = () => {
  const { quranData } = useQuran();
  return useMemo(() => buildSurahOptions(quranData), [quranData]);
};

export const HIZB_COUNT = 60;

export const HIZB_OPTIONS = Array.from({ length: HIZB_COUNT }, (_, i) => ({
  value: i + 1,
  label: `الحزب ${i + 1}`,
  badge: i + 1,
}));
