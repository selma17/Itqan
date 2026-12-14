import { useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { useQuran } from '../../context/QuranContext';
import { useSurahOptions } from '../../constants/quranOptions';
import useTestSetupForm from '../../hooks/useTestSetupForm';

const useSurahSelection = (navigation) => {
  const form = useTestSetupForm();
  const { quranData } = useQuran();
  const surahOptions = useSurahOptions();
  const [selectedSurah, setSelectedSurah] = useState(null);

  const selectedSurahData = useMemo(
    () => (selectedSurah && quranData ? quranData.surahs.find(s => s.number === selectedSurah) : null),
    [selectedSurah, quranData]
  );

  const isButtonDisabled = !selectedSurah || form.isCountMissing;
  const disabledLabel = form.getDisabledLabel('اختر السورة');

  const handleStartTest = () => {
    if (!selectedSurah) {
      Alert.alert('تنبيه', 'الرجاء اختيار سورة');
      return;
    }
    if (!form.validateQuestionCount()) return;

    navigation.navigate('Duaa', {
      testType: 'surah',
      surahNumber: selectedSurah,
      ...form.getCommonParams(),
    });
  };

  return {
    form,
    surahOptions,
    selectedSurahData,
    setSelectedSurah,
    isButtonDisabled,
    disabledLabel,
    handleStartTest,
    goBack: () => navigation.goBack(),
  };
};

export default useSurahSelection;
