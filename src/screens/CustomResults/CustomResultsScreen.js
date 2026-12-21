import React from 'react';
import { View } from 'react-native';
import { Text } from '../../components/shared/AppText';
import colors from '../../styles/homeColors';
import { Icon } from '../../icones';
import { wp } from '../../utils/responsive';
import ResultsLayout from '../../components/results/ResultsLayout';
import ScoreSummary from '../../components/results/ScoreSummary';
import SessionMistakes from '../../components/results/SessionMistakes';
import useCustomResults from './useCustomResults';
import styles from './styles';

const SourceRow = ({ row }) => (
  <View style={styles.sourceRow}>
    <View style={styles.sourceIcon}>
      <Icon name="book-open" size={wp(16)} color={colors.textLight} />
    </View>
    <View style={styles.sourceTexts}>
      <Text style={styles.sourceTitle}>{row.title}</Text>
      {row.subtitle ? <Text style={styles.sourceSubtitle}>{row.subtitle}</Text> : null}
    </View>
    {row.tag ? (
      <View style={styles.sourceTag}>
        <Text style={styles.sourceTagText}>{row.tag}</Text>
      </View>
    ) : null}
  </View>
);

const InfoCell = ({ label, value }) => (
  <View style={styles.cell}>
    <Text style={styles.cellLabel}>{label}</Text>
    <Text style={styles.cellValue} numberOfLines={1}>{value}</Text>
  </View>
);

const CustomResultsScreen = ({ navigation, route }) => {
  const r = useCustomResults(navigation, route);

  return (
    <ResultsLayout
      title="نتيجة الاختبار"
      subtitle="اختبار مخصص"
      onClose={r.backToTests}
      primary={{ label: 'إعادة نفس الاختبار', icon: 'refresh', onPress: r.retryTest }}
      secondary={{ label: 'اختيار جديد', icon: 'plus', onPress: r.newTest }}
      summary={
        <ScoreSummary
          horizontal
          percentage={r.percentage}
          score={r.score}
          total={r.totalQuestions}
          level={r.performance}
          tag={r.durationLabel}
          stats={[
            { label: 'صحيحة', value: r.score, color: colors.primary },
            { label: 'خاطئة', value: r.errors, color: colors.error },
            { label: 'الأسئلة', value: r.totalQuestions, color: colors.slogan },
          ]}
        />
      }
    >
      <SessionMistakes navigation={navigation} />
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <View style={styles.diamond} />
            <Text style={styles.cardTitle}>معلومات الاختبار</Text>
          </View>
          <Text style={styles.cardCount}>{r.totalQuestions} موضع</Text>
        </View>

        <Text style={styles.sectionLabel}>المصدر</Text>
        <View style={styles.sourceList}>
          {r.sourceRows.map(row => <SourceRow key={row.key} row={row} />)}
        </View>

        <View style={styles.cells}>
          <InfoCell label="النمط" value={r.modeLabel} />
          <InfoCell label="آيات للقراءة" value={`${r.versesToRead} آيات`} />
          <InfoCell label="المدة" value={r.durationLabel} />
        </View>
      </View>
    </ResultsLayout>
  );
};

export default CustomResultsScreen;
