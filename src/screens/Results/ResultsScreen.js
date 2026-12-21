import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../../components/shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';
import ResultsLayout from '../../components/results/ResultsLayout';
import ScoreSummary from '../../components/results/ScoreSummary';
import SessionMistakes from '../../components/results/SessionMistakes';
import useResults from './useResults';

const ResultsScreen = ({ navigation, route }) => {
  const { score, errors, total, percentage, level, backToTests, backToMain } = useResults(navigation, route);
  // Fin d'une séance de révision : retour à أخطاؤك plutôt qu'aux tests.
  // « إعادة » lancée depuis les résultats d'un test : la croix ramène à ces résultats.
  const review = !!route.params?.review;
  const backToMistakes = () => navigation.popTo('Mistakes');
  const close = !review ? backToTests : route.params?.reviewMode === 'retry' ? () => navigation.goBack() : backToMistakes;
  // Lancée depuis « ابدأ مراجعة اليوم » : on enchaîne avec les متشابهات dues du jour.
  const nextSimilar = review ? route.params?.nextSimilar || [] : [];
  const next = nextSimilar.length
    ? {
      label: `تابع: ${nextSimilar.length === 1 ? 'مجموعة متشابهات' : `${nextSimilar.length} مجموعات متشابهات`}`,
      icon: 'arrow-left',
      onPress: () => navigation.replace('SimilarQuiz', { ids: nextSimilar, mode: 'due' }),
    }
    : null;

  return (
    <ResultsLayout
      title={review ? 'نتيجة المراجعة' : 'نتائج الاختبار'}
      onClose={close}
      primary={next || (review
        ? { label: 'عودة إلى أخطائك', icon: 'arrow-left', onPress: backToMistakes }
        : { label: 'اختبار جديد', icon: 'arrow-left', onPress: backToTests })}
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
      <SessionMistakes navigation={navigation} />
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
