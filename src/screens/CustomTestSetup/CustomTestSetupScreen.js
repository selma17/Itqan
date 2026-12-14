import React from 'react';
import BottomSheetSelect from '../../components/BottomSheetSelect';
import FormScreenLayout from '../../components/shared/FormScreenLayout';
import FormCard from '../../components/shared/FormCard';
import SegmentedControl from '../../components/shared/SegmentedControl';
import ChipList from '../../components/shared/ChipList';
import CounterField from '../../components/shared/CounterField';
import QuestionOrderField from '../../components/shared/QuestionOrderField';
import QuestionCountField from '../../components/shared/QuestionCountField';
import ShowSurahNameField from '../../components/shared/ShowSurahNameField';
import selectStyles from '../../components/shared/selectStyles';
import { useSurahOptions, HIZB_OPTIONS } from '../../constants/quranOptions';
import PageRangesInput from './PageRangesInput';
import useCustomTestSetup from './useCustomTestSetup';

const SOURCE_TYPE_OPTIONS = [
  { value: 'surahs', label: 'سور' },
  { value: 'pages', label: 'نطاق صفحات' },
  { value: 'hizbs', label: 'أحزاب' },
];

const MODE_OPTIONS = [
  { value: 'sequential', label: 'متسلسل' },
  { value: 'random', label: 'عشوائي' },
];

const CustomTestSetupScreen = ({ navigation }) => {
  const setup = useCustomTestSetup(navigation);
  const surahOptions = useSurahOptions();
  const { form, sourceType } = setup;

  return (
    <FormScreenLayout
      title="أنشئ اختبارك الخاص"
      subtitle="اختبار مخصص"
      onBack={setup.goBack}
      onStart={setup.validateAndStart}
      disabled={setup.isButtonDisabled}
      disabledLabel={setup.disabledLabel}
      keyboardShouldPersistTaps="handled"
    >
      <FormCard title="مصدر الأسئلة">
        <SegmentedControl options={SOURCE_TYPE_OPTIONS} value={sourceType} onChange={setup.setSourceType} />
      </FormCard>

      {sourceType === 'surahs' && (
        <FormCard title="السور">
          <ChipList items={setup.selectedSurahBadges} onRemove={setup.removeSurah} />
          <BottomSheetSelect
            multiple
            placeholder="+ إضافة سورة"
            title="اختر السور"
            options={surahOptions}
            value={setup.selectedSurahs}
            onChange={setup.setSelectedSurahs}
            displayText="+ إضافة سورة"
            triggerStyle={selectStyles.addTrigger}
            textStyle={selectStyles.text}
          />
        </FormCard>
      )}

      {sourceType === 'pages' && (
        <FormCard title="نطاقات الصفحات">
          <PageRangesInput
            ranges={setup.pageRanges}
            onChange={setup.changePageRange}
            onAdd={setup.addPageRange}
            onRemove={setup.removePageRange}
          />
        </FormCard>
      )}

      {sourceType === 'hizbs' && (
        <FormCard title="الأحزاب">
          <ChipList items={setup.selectedHizbBadges} onRemove={setup.removeHizb} />
          <BottomSheetSelect
            multiple
            placeholder="+ إضافة حزب"
            title="اختر الأحزاب"
            options={HIZB_OPTIONS}
            value={setup.selectedHizbs}
            onChange={setup.setSelectedHizbs}
            displayText="+ إضافة حزب"
            triggerStyle={selectStyles.addTrigger}
            textStyle={selectStyles.text}
          />
        </FormCard>
      )}

      <QuestionCountField value={form.questionCount} onChange={form.setQuestionCount} />
      <QuestionOrderField mode={form.mode} onChange={form.selectMode} options={MODE_OPTIONS} />

      <CounterField
        title="عدد الآيات للقراءة"
        unit="آيات"
        value={setup.versesToRead}
        onChange={setup.setVersesToRead}
        onFocus={setup.checkVersesToRead}
        startValue={3}
        placeholder="مثال: 3"
      />

      <ShowSurahNameField value={form.showSurahName} onChange={form.setShowSurahName} />
    </FormScreenLayout>
  );
};

export default CustomTestSetupScreen;
