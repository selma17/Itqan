import React, { useState } from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, StyleSheet } from 'react-native';
import { Text } from '../../components/shared/AppText';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import FormHeader from '../../components/shared/FormHeader';
import LoadingView from '../../components/LoadingView';
import { QURAN_FONT } from '../../components/mutashabihat/palette';
import { questionPrompt } from '../../components/mutashabihat/kinds';
import useSimilarQuiz from './useSimilarQuiz';
import ChoiceModal from '../../components/test/ChoiceModal';
import useHardwareBack from '../../hooks/useHardwareBack';
import WideBackdrop from '../../components/shared/WideBackdrop';

const TITLES = { due: 'مراجعة المتشابهات', scope: 'اختبار متشابهات حفظي', group: 'اختبار المتشابهات' };
const GOLD_BORDER = '#E3D193';

const Blank = ({ text, state }) => (
  <Text style={[styles.blank, state === 'right' && styles.blankRight, state === 'wrong' && styles.blankWrong]}>
    {text || '  ؟  '}
  </Text>
);

const SimilarQuizScreen = ({ navigation, route }) => {
  const quiz = useSimilarQuiz(route);
  const { sim, question: q, picked } = quiz;
  const [confirmQuit, setConfirmQuit] = useState(false);
  // Retour (en-tête ou Android) : confirmation dès qu'une réponse a été donnée.
  const onBack = () => {
    if (!quiz.ready || quiz.done || !quiz.started) navigation.goBack();
    else setConfirmQuit(true);
  };
  const quit = () => { setConfirmQuit(false); quiz.quit(); navigation.goBack(); };
  useHardwareBack(onBack);
  const backLabel = route.params?.from === 'compare' ? 'رجوع إلى المقارنة' : route.params?.auto ? 'رجوع إلى الاختبارات' : 'رجوع إلى المتشابهات';

  if (!quiz.ready) return <LoadingView message="جارٍ التحميل..." />;
  if (quiz.empty) return <LoadingView spinner={false} message="لا توجد أسئلة لهذه المجموعات" />;

  const refOf = (key) => {
    const [s, a] = key.split(':').map(Number);
    return `${sim.surahName(s)} ${a}`;
  };

  if (quiz.done) {
    const right = quiz.groupsTotal - quiz.groupsWrong;
    return (
      <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
        <WideBackdrop />
        <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
        <View style={styles.column}>
          <FormHeader title={TITLES[quiz.mode]} onBack={() => navigation.goBack()} />
          <View style={styles.summary}>
            <Text style={styles.summaryValue}>{`${quiz.score} / ${quiz.total}`}</Text>
            <Text style={styles.summaryText}>
              {quiz.groupsWrong === 0
                ? 'أحسنت! ميّزت بين كل الآيات المتشابهة.'
                : `أتقنت ${right} من ${quiz.groupsTotal} ${quiz.groupsTotal === 1 ? 'مجموعة' : 'مجموعات'}. المجموعات التي أخطأت فيها أضيفت إلى متشابهاتي وتعود غداً.`}
            </Text>
            <TouchableOpacity style={styles.primary} onPress={() => navigation.goBack()} activeOpacity={0.85}>
              <Text style={styles.primaryText}>{backLabel}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const answered = !!picked;
  const chosen = q.choices.find(c => c.key === picked);
  const right = q.choices.find(c => c.correct);
  const blankText = answered ? right.text : '';
  const blankState = answered ? (chosen.correct ? 'right' : 'wrong') : null;

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <WideBackdrop />
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader title={TITLES[quiz.mode]} subtitle={`السؤال ${quiz.position} من ${quiz.total}`} onBack={onBack}>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${(quiz.position / quiz.total) * 100}%` }]} />
          </View>
        </FormHeader>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitles}>
                <Text style={styles.cardTitle}>{`سورة ${sim.surahName(q.s)} · آية ${q.a}`}</Text>
                <Text style={styles.cardSub}>
                  {`الحزب ${sim.hizbOf(q.key) ?? '-'} · ${questionPrompt(sim.index.byId[q.groupId]?.kind, q.mode)}`}
                </Text>
              </View>
            </View>
            {q.prev ? <Text style={styles.prev}>{q.prev.cut ? '… ' : ''}{q.prev.text}</Text> : null}
            <View style={styles.stemBox}>
              {q.mode === 'next' ? (
                <Text style={styles.stem}>
                  {q.stemCut ? '… ' : ''}{q.stem}{' '}
                  <Blank text={blankText} state={blankState} />
                </Text>
              ) : (
                <Text style={styles.stem}>
                  <Blank text={blankText} state={blankState} />
                  {' '}{q.after}{q.afterCut ? ' …' : ''}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.choices}>
            {q.choices.map(c => {
              const isPicked = c.key === picked;
              const style = !answered ? null : c.correct ? styles.choiceRight : isPicked ? styles.choiceWrong : styles.choiceDim;
              return (
                <TouchableOpacity
                  key={c.key}
                  style={[styles.choice, style]}
                  onPress={() => quiz.pick(c)}
                  disabled={answered}
                  activeOpacity={0.8}
                >
                  <Text style={styles.choiceText}>{c.text}</Text>
                  {answered ? (
                    <Text style={[styles.choiceTag, c.correct && styles.choiceTagRight]}>{refOf(c.key)}</Text>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>

          {answered ? (
            <>
              <View style={[styles.feedback, chosen.correct ? styles.feedbackRight : styles.feedbackWrong]}>
                <View style={styles.feedbackTexts}>
                  <Text style={[styles.feedbackTitle, { color: chosen.correct ? '#1E5E47' : '#9C2F2F' }]}>
                    {chosen.correct ? 'أحسنت' : `هذه في ${refOf(chosen.key)}`}
                  </Text>
                  {quiz.note ? <Text style={styles.feedbackNote}>{`ضابطي: ${quiz.note}`}</Text> : null}
                </View>
                <TouchableOpacity
                  style={styles.compare}
                  onPress={() => navigation.push('SimilarCompare', { id: q.groupId, fromQuiz: true })}
                  activeOpacity={0.8}
                >
                  <Text style={styles.compareText}>قارن</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity style={styles.primary} onPress={quiz.next} activeOpacity={0.85}>
                <Text style={styles.primaryText}>{quiz.position === quiz.total ? 'النتيجة' : 'التالية'}</Text>
              </TouchableOpacity>
            </>
          ) : null}
        </ScrollView>
      </View>
      <ChoiceModal
        visible={confirmQuit}
        onRequestClose={() => setConfirmQuit(false)}
        title="تأكيد الخروج"
        message="هل تريد إنهاء الاختبار؟ المجموعات التي أخطأت فيها تُحفظ في متشابهاتي."
        actions={[
          { label: 'متابعة', variant: 'primary', onPress: () => setConfirmQuit(false) },
          { label: 'إنهاء', variant: 'secondary', onPress: quit },
        ]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  content: { padding: wp(12), paddingBottom: wp(28), gap: wp(8) },
  track: { height: wp(6), borderRadius: wp(3), backgroundColor: 'rgba(255,255,255,0.2)', marginTop: wp(10), flexDirection: 'row-reverse' },
  bar: { height: wp(6), borderRadius: wp(3), backgroundColor: colors.goldButton },

  card: { backgroundColor: colors.bgWhite, borderRadius: wp(16), borderWidth: 1.5, borderColor: GOLD_BORDER, padding: wp(10), gap: wp(6) },
  cardHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(10) },
  cardTitles: { flex: 1 },
  cardTitle: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textPrimary },
  cardSub: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(11), color: colors.textSecondary },
  prev: { fontFamily: QURAN_FONT, paddingHorizontal: wp(4), fontSize: fp(17), lineHeight: fp(34), color: colors.textSecondary, textAlign: 'right', writingDirection: 'rtl' },
  stemBox: { backgroundColor: '#FFFDF6', borderRadius: wp(12), borderWidth: 1, borderColor: GOLD_BORDER, paddingVertical: wp(8), paddingHorizontal: wp(10) },
  stem: { fontFamily: QURAN_FONT, paddingHorizontal: wp(4), fontSize: fp(22), lineHeight: fp(44), color: '#000', textAlign: 'center', writingDirection: 'rtl' },
  blank: { color: colors.secondary, textDecorationLine: 'underline' },
  blankRight: { color: '#1E5E47', backgroundColor: '#DCEFE5', textDecorationLine: 'none' },
  blankWrong: { color: '#1E5E47', backgroundColor: '#DCEFE5', textDecorationLine: 'none' },

  choices: { gap: wp(6) },
  choice: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: wp(8),
    minHeight: wp(52),
    paddingVertical: wp(6),
    paddingHorizontal: wp(14),
    borderRadius: wp(14),
    borderWidth: 1.5,
    borderColor: GOLD_BORDER,
    backgroundColor: colors.bgWhite,
  },
  choiceRight: { backgroundColor: '#DCEFE5', borderColor: '#1E5E47', borderWidth: 2 },
  choiceWrong: { backgroundColor: '#FBE9E7', borderColor: '#9C2F2F', borderWidth: 2 },
  choiceDim: { borderColor: '#EFE8D2', opacity: 0.75 },
  choiceText: { flexShrink: 1, fontFamily: QURAN_FONT, paddingHorizontal: wp(4), fontSize: fp(20), lineHeight: fp(38), color: '#000', textAlign: 'right', writingDirection: 'rtl' },
  choiceTag: { fontFamily: fonts.uiMedium, fontSize: fp(12), lineHeight: fp(18), includeFontPadding: false, textAlignVertical: 'center', color: '#6B5418' },
  choiceTagRight: { color: '#1E5E47' },

  feedback: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(10), borderRadius: wp(14), paddingVertical: wp(8), paddingHorizontal: wp(12) },
  feedbackRight: { backgroundColor: '#DCEFE5' },
  feedbackWrong: { backgroundColor: '#FBE9E7' },
  feedbackTexts: { flex: 1, gap: wp(2) },
  feedbackTitle: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(14) },
  feedbackNote: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(12), lineHeight: fp(20), color: colors.textPrimary },
  compare: { minHeight: wp(40), paddingHorizontal: wp(16), paddingVertical: wp(6), borderRadius: wp(12), borderWidth: 1, borderColor: GOLD_BORDER, backgroundColor: colors.bgWhite, alignItems: 'center', justifyContent: 'center' },
  compareText: { fontFamily: fonts.uiBold, fontSize: fp(13), lineHeight: fp(20), includeFontPadding: false, color: colors.primary },

  primary: { minHeight: wp(48), borderRadius: wp(14), backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: wp(20) },
  primaryText: { fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textLight },

  summary: { padding: wp(24), gap: wp(16), alignItems: 'stretch' },
  summaryValue: { textAlign: 'center', fontFamily: fonts.uiBold, fontSize: fp(40), color: colors.primary },
  summaryText: { textAlign: 'center', fontFamily: fonts.uiMedium, fontSize: fp(14), lineHeight: fp(24), color: colors.textSecondary },
});

export default SimilarQuizScreen;
