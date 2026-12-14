import React from 'react';
import BottomSheetSelect from '../../components/BottomSheetSelect';
import FormScreenLayout from '../../components/shared/FormScreenLayout';
import FormCard from '../../components/shared/FormCard';
import SegmentedControl from '../../components/shared/SegmentedControl';
import QuestionOrderField from '../../components/shared/QuestionOrderField';
import QuestionCountField from '../../components/shared/QuestionCountField';
import ShowSurahNameField from '../../components/shared/ShowSurahNameField';
import selectStyles from '../../components/shared/selectStyles';
import InfoCard from '../../components/InfoCard';
import useGeneralPartsSelection from './useGeneralPartsSelection';
import { CATEGORY_OPTIONS } from './partsConfig';

const GeneralPartsSelectionScreen = ({ navigation }) => {
  const {
    form, selectedCategory, changeCategory, partOptions, selectedPart,
    selectedPartId, setSelectedPartId, infoRows,
    isButtonDisabled, disabledLabel, handleStartTest, goBack,
  } = useGeneralPartsSelection(navigation);

  return (
    <FormScreenLayout
      title="مواضع من أجزاء"
      subtitle="أنصاف وأرباع القرآن"
      onBack={goBack}
      onStart={handleStartTest}
      disabled={isButtonDisabled}
      disabledLabel={disabledLabel}
    >
      <FormCard title="نوع التقسيم">
        <SegmentedControl options={CATEGORY_OPTIONS} value={selectedCategory} onChange={changeCategory} />
      </FormCard>

      <FormCard title="الجزء">
        <BottomSheetSelect
          placeholder="اختر الجزء"
          title="اختر الجزء"
          options={partOptions}
          value={selectedPartId}
          onChange={setSelectedPartId}
          triggerStyle={selectStyles.trigger}
          textStyle={selectStyles.text}
        />
      </FormCard>

      {selectedPart && infoRows.length > 0 && <InfoCard title={selectedPart.label} rows={infoRows} />}

      <QuestionOrderField mode={form.mode} onChange={form.selectMode} />
      <QuestionCountField value={form.questionCount} onChange={form.setQuestionCount} />
      <ShowSurahNameField value={form.showSurahName} onChange={form.setShowSurahName} />
    </FormScreenLayout>
  );
};

export default GeneralPartsSelectionScreen;
