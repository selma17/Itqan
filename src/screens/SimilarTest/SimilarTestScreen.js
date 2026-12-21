import React, { useEffect, useRef, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, StyleSheet } from 'react-native';
import { Text } from '../../components/shared/AppText';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import FormHeader from '../../components/shared/FormHeader';
import LoadingView from '../../components/LoadingView';
import ChoiceModal from '../../components/test/ChoiceModal';
import { QURAN_FONT, verseColor } from '../../components/mutashabihat/palette';
import { questionPrompt } from '../../components/mutashabihat/kinds';
import useMutashabihat from '../../hooks/useMutashabihat';
import useScope from '../../hooks/useScope';
import useHardwareBack from '../../hooks/useHardwareBack';
import { markSeen, recordGroupResult } from '../../services/similarStore';
import { recordAnswer } from '../../services/progressStore';
import { recordError } from '../../utils/errorReporting';
import { testGroups } from './testFilter';
import { pickTest } from './pickTest';
import WideBackdrop from '../../components/shared/WideBackdrop';

const GOLD_BORDER = '#E3D193';

// Test des متشابهات : début de la آية jusqu'à la bifurcation, l'utilisateur récite la suite,
// « أظهر » montre la bonne suite et celles des آيات voisines, puis أصبت / أخطأت.
const SimilarTestScreen = ({ navigation, route }) => {
  const params = route.params || {};
  const sim = useMutashabihat();
  const scope = useScope();
  const [questions, setQuestions] = useState(null);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [wrong, setWrong] = useState([]); // questions ratées
  const [score, setScore] = useState(0);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const answered = useRef(0);

  // Tirage une seule fois, quand les données sont prêtes.
  useEffect(() => {
    if (questions || sim.loading || scope.loading) return;
    const { groups, allowed } = testGroups(sim, scope.set, params);
    setQuestions(pickTest({ groups, seen: sim.data.seen, textOf: sim.textOf, allowed }));
  }, [sim.loading, scope.loading]);

  const done = !!questions && index >= questions.length;
  const onBack = () => {
    if (!questions || done || answered.current === 0) navigation.goBack();
    else setConfirmQuit(true);
  };
  useHardwareBack(onBack);

  if (!questions) return <LoadingView message="جارٍ التحميل..." />;
  if (!questions.length) return <LoadingView spinner={false} message="لا توجد متشابهات في هذا الاختيار" />;

  const refOf = (key) => {
    const [s, a] = key.split(':').map(Number);
    return `${sim.surahName(s)} ${a}`;
  };

  const answer = (correct) => {
    const q = questions[index];
    try {
      const prompt = { surahNumber: q.s, verseNumber: q.a, hizb: sim.hizbOf(q.key) };
      recordAnswer(sim.riwaya, {
        prompt, correct, stumble: correct ? null : prompt, type: correct ? null : 'similar',
        review: true, firstOfTest: answered.current === 0,
      });
      recordGroupResult(sim.riwaya, q.groupId, correct ? { correct: true } : { correct: false, from: q.key, to: null });
      markSeen(sim.riwaya, [{ groupId: q.groupId, key: q.key }]);
    } catch (e) {
      recordError(e, { source: 'similarTest' });
    }
    answered.current += 1;
    if (correct) setScore(n => n + 1); else setWrong(w => [...w, q]);
    setRevealed(false);
    setIndex(i => i + 1);
  };

  const quitModal = (
    <ChoiceModal
      visible={confirmQuit}
      onRequestClose={() => setConfirmQuit(false)}
      title="تأكيد الخروج"
      message="هل تريد إنهاء الاختبار؟ تُحفظ إجاباتك السابقة."
      actions={[
        { label: 'متابعة', variant: 'primary', onPress: () => setConfirmQuit(false) },
        { label: 'إنهاء', variant: 'secondary', onPress: () => { setConfirmQuit(false); navigation.goBack(); } },
      ]}
    />
  );

  if (done) {
    return (
      <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
        <WideBackdrop />
        <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
        <View style={styles.column}>
          <FormHeader title="نتيجة الاختبار" onBack={() => navigation.goBack()} />
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.scoreCard}>
              <Text style={styles.scoreValue}>{`${score} / ${questions.length}`}</Text>
              <Text style={styles.scoreText}>
                {wrong.length === 0 ? 'أحسنت! ميّزت بين كل المتشابهات.' : 'المواضع التي أخطأت فيها أضيفت إلى متشابهاتي وأخطائك، وتعود غداً.'}
              </Text>
            </View>
            {wrong.map(q => (
              <View key={q.key} style={styles.wrongRow}>
                <View style={styles.wrongTexts}>
                  <Text style={styles.wrongRef}>{refOf(q.key)}</Text>
                  <Text style={styles.wrongStem} numberOfLines={1}>{q.mode === 'next' ? `${q.stem} …` : `… ${q.after}`}</Text>
                </View>
                <TouchableOpacity style={styles.compare} onPress={() => navigation.push('SimilarCompare', { id: q.groupId, fromQuiz: true })} activeOpacity={0.8}>
                  <Text style={styles.compareText}>قارن</Text>
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={styles.primary} onPress={() => navigation.replace('SimilarTest', params)} activeOpacity={0.85}>
              <Text style={styles.primaryText}>اختبار جديد</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondary} onPress={() => navigation.goBack()} activeOpacity={0.8}>
              <Text style={styles.secondaryText}>رجوع</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  const q = questions[index];
  const right = q.choices.find(c => c.correct);
  const others = q.choices.filter(c => !c.correct);
  const gap = <Text style={styles.gap}>{revealed ? right.text : ' … ؟ … '}</Text>;

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <WideBackdrop />
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader title="اختبار المتشابهات" subtitle={`السؤال ${index + 1} من ${questions.length}`} onBack={onBack}>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${((index + 1) / questions.length) * 100}%` }]} />
          </View>
        </FormHeader>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{`سورة ${sim.surahName(q.s)} · آية ${q.a}`}</Text>
            <Text style={styles.cardSub}>{questionPrompt(sim.index.byId[q.groupId]?.kind, q.mode, true)}</Text>
            <View style={styles.stemBox}>
              {q.mode === 'next' ? (
                <Text style={styles.stem}>{q.stemCut ? '… ' : ''}{q.stem} {gap}</Text>
              ) : (
                <Text style={styles.stem}>{gap} {q.after}{q.afterCut ? ' …' : ''}</Text>
              )}
            </View>
          </View>

          {revealed ? (
            <View style={styles.others}>
              <Text style={styles.othersTitle}>وفي الآيات المتشابهة:</Text>
              {others.map((c, i) => {
                const col = verseColor(i + 1);
                return (
                  <View key={c.key} style={styles.otherRow}>
                    <Text style={[styles.otherText, { color: col.fg, backgroundColor: col.bg }]}>{c.text}</Text>
                    <Text style={styles.otherRef}>{refOf(c.key)}</Text>
                  </View>
                );
              })}
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.actions}>
          {revealed ? (
            <>
              <TouchableOpacity style={[styles.action, styles.wrongBtn]} onPress={() => answer(false)} activeOpacity={0.85}>
                <Icon name="close" size={wp(16)} color="#9C2F2F" />
                <Text style={[styles.actionText, { color: '#9C2F2F' }]}>أخطأت</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.action, styles.rightBtn]} onPress={() => answer(true)} activeOpacity={0.85}>
                <Icon name="check" size={wp(16)} color={colors.textLight} />
                <Text style={[styles.actionText, { color: colors.textLight }]}>أصبت</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity style={[styles.action, styles.rightBtn]} onPress={() => setRevealed(true)} activeOpacity={0.85}>
              <Icon name="eye" size={wp(16)} color={colors.goldButton} />
              <Text style={[styles.actionText, { color: colors.textLight }]}>أظهر الجواب</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
      {quitModal}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  content: { padding: wp(12), paddingBottom: wp(20), gap: wp(10) },
  track: { height: wp(6), borderRadius: wp(3), backgroundColor: 'rgba(255,255,255,0.2)', marginTop: wp(10), flexDirection: 'row-reverse' },
  bar: { height: wp(6), borderRadius: wp(3), backgroundColor: colors.goldButton },

  card: { backgroundColor: colors.bgWhite, borderRadius: wp(16), borderWidth: 1.5, borderColor: GOLD_BORDER, padding: wp(12), gap: wp(4) },
  cardTitle: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textPrimary },
  cardSub: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(12), color: colors.textSecondary },
  stemBox: { marginTop: wp(6), backgroundColor: '#FFFDF6', borderRadius: wp(12), borderWidth: 1, borderColor: GOLD_BORDER, paddingVertical: wp(10), paddingHorizontal: wp(10) },
  stem: { fontFamily: QURAN_FONT, paddingHorizontal: wp(4), fontSize: fp(23), lineHeight: fp(46), color: '#000', textAlign: 'center', writingDirection: 'rtl' },
  gap: { color: '#1E5E47', backgroundColor: '#DCEFE5' },

  others: { backgroundColor: colors.bgWhite, borderRadius: wp(14), borderWidth: 1, borderColor: colors.borderLight, padding: wp(12), gap: wp(6) },
  othersTitle: { textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.textSecondary },
  otherRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: wp(8) },
  otherText: { flexShrink: 1, fontFamily: QURAN_FONT, fontSize: fp(18), lineHeight: fp(34), borderRadius: wp(8), paddingHorizontal: wp(8), writingDirection: 'rtl' },
  otherRef: { fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.slogan },

  actions: { flexDirection: 'row-reverse', gap: wp(10), padding: wp(12) },
  action: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: wp(8), minHeight: wp(52), borderRadius: wp(14) },
  rightBtn: { backgroundColor: colors.primary },
  wrongBtn: { backgroundColor: '#FBE9E7', borderWidth: 1.5, borderColor: '#E7B9B3' },
  actionText: { fontFamily: fonts.uiBold, fontSize: fp(16) },

  scoreCard: { backgroundColor: colors.bgWhite, borderRadius: wp(16), borderWidth: 1, borderColor: colors.borderLight, padding: wp(16), alignItems: 'center', gap: wp(6) },
  scoreValue: { fontFamily: fonts.uiBold, fontSize: fp(36), color: colors.primary },
  scoreText: { textAlign: 'center', fontFamily: fonts.uiMedium, fontSize: fp(13), lineHeight: fp(22), color: colors.textSecondary },
  wrongRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(10), backgroundColor: '#FBE9E7', borderRadius: wp(14), padding: wp(10) },
  wrongTexts: { flex: 1 },
  wrongRef: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(13), color: '#9C2F2F' },
  wrongStem: { textAlign: 'right', fontFamily: QURAN_FONT, paddingHorizontal: wp(4), fontSize: fp(16), lineHeight: fp(30), color: colors.textPrimary },
  compare: { minHeight: wp(40), paddingHorizontal: wp(16), borderRadius: wp(12), borderWidth: 1, borderColor: GOLD_BORDER, backgroundColor: colors.bgWhite, alignItems: 'center', justifyContent: 'center' },
  compareText: { fontFamily: fonts.uiBold, fontSize: fp(13), color: colors.primary },
  primary: { minHeight: wp(50), borderRadius: wp(14), backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontFamily: fonts.uiBold, fontSize: fp(16), color: colors.textLight },
  secondary: { minHeight: wp(46), borderRadius: wp(14), borderWidth: 1, borderColor: GOLD_BORDER, backgroundColor: colors.bgWhite, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontFamily: fonts.uiMedium, fontSize: fp(14), color: colors.textSecondary },
});

export default SimilarTestScreen;
