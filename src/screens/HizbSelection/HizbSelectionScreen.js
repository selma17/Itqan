import React from 'react';
import BottomSheetSelect from '../../components/BottomSheetSelect';
import FormScreenLayout from '../../components/shared/FormScreenLayout';
import FormCard from '../../components/shared/FormCard';
import QuestionOrderField from '../../components/shared/QuestionOrderField';
import QuestionCountField from '../../components/shared/QuestionCountField';
import ShowSurahNameField from '../../components/shared/ShowSurahNameField';
import selectStyles from '../../components/shared/selectStyles';
import InfoCard from '../../components/InfoCard';
import useHizbSelection from './useHizbSelection';

const HizbSelectionScreen = ({ navigation }) => {
  const {
    form, hizbOptions, selectedHizb, setSelectedHizb, selectedHizbOption,
    infoRows, isButtonDisabled, disabledLabel, handleStartTest, goBack,
  } = useHizbSelection(navigation);

  return (
    <FormScreenLayout
      title="مواضع من حزب"
      subtitle="اختبار في حزب معين"
      onBack={goBack}
      onStart={handleStartTest}
      disabled={isButtonDisabled}
      disabledLabel={disabledLabel}
    >
      <FormCard title="الحزب">
        <BottomSheetSelect
          placeholder="اختر الحزب"
          title="اختر الحزب"
          options={hizbOptions}
          value={selectedHizb}
          onChange={setSelectedHizb}
          triggerStyle={selectStyles.trigger}
          textStyle={selectStyles.text}
        />
      </FormCard>

      {selectedHizbOption && <InfoCard title={selectedHizbOption.label} rows={infoRows} />}

      <QuestionOrderField mode={form.mode} onChange={form.selectMode} />
      <QuestionCountField value={form.questionCount} onChange={form.setQuestionCount} />
      <ShowSurahNameField value={form.showSurahName} onChange={form.setShowSurahName} />
    </FormScreenLayout>
  );
};

export default HizbSelectionScreen;
