import React from 'react';
import { View } from 'react-native';
import { Text } from '../../components/shared/AppText';
import BottomSheetSelect from '../../components/BottomSheetSelect';
import FormScreenLayout from '../../components/shared/FormScreenLayout';
import FormCard from '../../components/shared/FormCard';
import QuestionOrderField from '../../components/shared/QuestionOrderField';
import QuestionCountField from '../../components/shared/QuestionCountField';
import selectStyles from '../../components/shared/selectStyles';
import useSurahSelection from './useSurahSelection';
import styles from './styles';

const SurahInfoCard = ({ surah }) => (
  <View style={styles.surahInfoCard}>
    <View style={styles.surahInfoHeader}>
      <View style={styles.surahNumberBadge}>
        <Text style={styles.surahNumberText}>{surah.number}</Text>
      </View>
      <View style={styles.surahNameContainer}>
        <Text style={styles.surahName}>{surah.name}</Text>
        <Text style={styles.surahType}>{surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}</Text>
      </View>
    </View>

    <View style={styles.surahStats}>
      <View style={styles.statItem}>
        <Text style={styles.statLabel}>عدد الآيات</Text>
        <Text style={styles.statValue}>{surah.verses}</Text>
      </View>
      <View style={styles.statDivider} />
      <View style={styles.statItem}>
        <Text style={styles.statLabel}>رقم الصفحة</Text>
        <Text style={styles.statValue}>{surah.page}</Text>
      </View>
    </View>
  </View>
);

const SurahSelectionScreen = ({ navigation }) => {
  const {
    form, surahOptions, selectedSurahData, setSelectedSurah,
    isButtonDisabled, disabledLabel, handleStartTest, goBack,
  } = useSurahSelection(navigation);

  return (
    <FormScreenLayout
      title="مواضع من سورة"
      subtitle="اختبار في سورة معينة"
      onBack={goBack}
      onStart={handleStartTest}
      disabled={isButtonDisabled}
      disabledLabel={disabledLabel}
    >
      <FormCard title="السورة">
        <BottomSheetSelect
          placeholder="اختر السورة"
          title="اختر السورة"
          options={surahOptions}
          displayText={
            selectedSurahData
              ? `${selectedSurahData.number}. ${selectedSurahData.name} - ${selectedSurahData.verses} آية`
              : undefined
          }
          value={selectedSurahData?.number}
          onChange={setSelectedSurah}
          triggerStyle={selectStyles.trigger}
          textStyle={selectStyles.text}
        />
      </FormCard>

      {selectedSurahData && <SurahInfoCard surah={selectedSurahData} />}

      <QuestionOrderField mode={form.mode} onChange={form.selectMode} />
      <QuestionCountField value={form.questionCount} onChange={form.setQuestionCount} />
    </FormScreenLayout>
  );
};

export default SurahSelectionScreen;
