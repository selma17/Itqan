import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';
import ResultsLayout from '../../components/results/ResultsLayout';
import ScoreSummary from '../../components/results/ScoreSummary';
import useResults from './useResults';

const ResultsScreen = ({ navigation, route }) => {
  const { score, errors, total, percentage, level, backToTests, backToMain } = useResults(navigation, route);

  return (
    <ResultsLayout
      title="نتائج الاختبار"
      onClose={backToTests}
      primary={{ label: 'اختبار جديد', icon: 'arrow-left', onPress: backToTests }}
      secondary={{ icon: 'home', onPress: backToMain }}
      summary={
        <ScoreSummary
          percentage={percentage}
          score={score}
          total={total}
          level={level}
          stats={[
            { label: 'صحيحة', value: score, color: colors.primary },
            { label: 'أخطأت', value: errors, color: colors.error },
            { label: 'المجموع', value: total, color: colors.slogan },
          ]}
        />
      }
    >
      <View style={styles.quote}>
        <Text style={styles.quoteText}>
          ﴿ وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِلْمُؤْمِنِينَ ﴾
        </Text>
        <Text style={styles.quoteReference}>◆ الإسراء • ٨٢</Text>
      </View>
    </ResultsLayout>
  );
};

const styles = StyleSheet.create({
  quote: {
    backgroundColor: '#F3EAC9',
    borderRadius: wp(18),
    paddingVertical: wp(14),
    paddingHorizontal: wp(16),
    alignItems: 'center',
    gap: wp(4),
  },
  quoteText: {
    fontFamily: fonts.quranBold,
    fontSize: fp(18),
    lineHeight: fp(32),
    color: colors.primary,
    textAlign: 'center',
  },
  quoteReference: { fontFamily: fonts.uiMedium, fontSize: fp(10), color: colors.slogan },
});

export default ResultsScreen;
