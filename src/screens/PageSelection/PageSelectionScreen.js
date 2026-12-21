import React from 'react';
import { View } from 'react-native';
import { Text, TextInput } from '../../components/shared/AppText';
import colors from '../../styles/homeColors';
import { Icon } from '../../icones';
import { wp } from '../../utils/responsive';
import FormScreenLayout from '../../components/shared/FormScreenLayout';
import FormCard from '../../components/shared/FormCard';
import QuestionOrderField from '../../components/shared/QuestionOrderField';
import QuestionCountField from '../../components/shared/QuestionCountField';
import ShowSurahNameField from '../../components/shared/ShowSurahNameField';
import usePageSelection from './usePageSelection';
import styles from './styles';

const PageBox = ({ label, value, onChange, placeholder, returnKeyType }) => (
  <View style={styles.pageBox}>
    <Text style={styles.pageBoxLabel}>{label}</Text>
    <TextInput
      style={styles.pageBoxInput}
      value={value}
      onChangeText={onChange}
      keyboardType="number-pad"
      placeholder={placeholder}
      placeholderTextColor={colors.textSecondary}
      maxLength={3}
      returnKeyType={returnKeyType}
    />
  </View>
);

const PageSelectionScreen = ({ navigation }) => {
  const {
    form, pageFrom, pageTo, setPageFrom, setPageTo, isRangeValid, pageCount,
    isButtonDisabled, disabledLabel, handleStartTest, goBack,
  } = usePageSelection(navigation);

  return (
    <FormScreenLayout
      title="مواضع من صفحات"
      subtitle="اختبار في نطاق صفحات"
      onBack={goBack}
      onStart={handleStartTest}
      disabled={isButtonDisabled}
      disabledLabel={disabledLabel}
      keyboardShouldPersistTaps="handled"
    >
      <FormCard title="نطاق الصفحات">
        <View style={styles.rangeRow}>
          <PageBox label="من الصفحة" value={pageFrom} onChange={setPageFrom} placeholder="1" returnKeyType="next" />
          <Icon name="arrow-left" size={wp(16)} color={colors.secondary} />
          <PageBox label="إلى الصفحة" value={pageTo} onChange={setPageTo} placeholder="604" returnKeyType="done" />
        </View>

        {isRangeValid && <Text style={styles.pageCount}>عدد الصفحات: {pageCount}</Text>}

        <View style={styles.helpRow}>
          <Icon name="info" size={wp(14)} color={colors.secondary} />
          <Text style={styles.helpText}>
            القرآن الكريم يحتوي على 604 صفحات في مصحف المدينة النبوية
          </Text>
        </View>
      </FormCard>

      <QuestionOrderField mode={form.mode} onChange={form.selectMode} />
      <QuestionCountField value={form.questionCount} onChange={form.setQuestionCount} />
      <ShowSurahNameField value={form.showSurahName} onChange={form.setShowSurahName} />
    </FormScreenLayout>
  );
};

export default PageSelectionScreen;
