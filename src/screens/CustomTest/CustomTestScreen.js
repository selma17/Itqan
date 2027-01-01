import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../../components/shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';
import TestScreenLayout from '../../components/test/TestScreenLayout';
import ChoiceModal from '../../components/test/ChoiceModal';
import LoadingView from '../../components/LoadingView';
import { formatTimer } from '../../utils/format';
import MistakeSheet from '../../components/test/MistakeSheet';
import useMistakeCapture from '../../hooks/useMistakeCapture';
import useCustomTestSession from './useCustomTestSession';
import DuaaModal from '../../components/test/DuaaModal';
import { testScopeText, testFormatText } from '../../utils/testSummary';
import { useQuran } from '../../context/QuranContext';

const TimerChip = ({ seconds }) => (
  <View style={styles.timer}>
    <Text style={styles.timerText}>{formatTimer(seconds)}</Text>
  </View>
);

const CustomTestScreen = ({ navigation, route }) => {
  const [started, setStarted] = useState(false);
  const { quranData } = useQuran();
  const session = useCustomTestSession(navigation, route, started);
  const { currentVerse, isCompleted } = session;
  // Enregistrement des réponses (statistiques, أخطاؤك) autour des actions du test.
  // Le panneau du type de faute remplace la confirmation « هل نسيت هذا الموضع ؟ » ;
  // s'il est désactivé, la même confirmation est affichée avant de compter la faute.
  const capture = useMistakeCapture({ questionKey: session.progress.current, currentVerse });

  if (!session.ready) return null;
  if (session.loading || !currentVerse) return <LoadingView message="جاري تحميل الاختبار..." />;

  const readCount = Math.min(session.versesReadCount, session.versesToRead);

  return (
    <TestScreenLayout
      onBack={() => session.setShowQuitModal(true)}
      headerRight={<TimerChip seconds={session.elapsed} />}
      progress={session.progress}
      correct={session.score}
      wrong={session.errors}
      previous={capture.previous}
      caption={`الآيات المقروءة ${readCount}/${session.versesToRead}`}
      question={{
        badge: session.progress.current,
        surahName: currentVerse.surahName,
        verseNumber: currentVerse.verseNumber,
        showSurahName: session.showSurahName,
        text: currentVerse.text,
        fontSize: session.verseFontSize,
        footerItems: [
          `الآية ${currentVerse.verseNumber}`,
          `الصفحة ${currentVerse.page}`,
          `الجزء ${currentVerse.juz}`,
        ],
      }}
      actions={{
        onWrong: capture.wrong(session.submitWrong, { needsConfirm: true }),
        // « أصبت » n'est actif qu'une fois les آيات lues (correctDisabled).
        onCorrect: isCompleted ? capture.correct(session.answerCorrect) : session.answerCorrect,
        correctLabel: session.isLastQuestion ? 'أصبت، إنهاء الاختبار' : 'أصبت، سؤال جديد',
        correctDisabled: !isCompleted,
        onNext: session.nextVerse,
        nextDisabled: isCompleted,
        onQuit: () => session.setShowQuitModal(true),
      }}
    >
      <ChoiceModal
        visible={session.showQuitModal}
        title="تأكيد الخروج"
        message="هل تريد إنهاء الاختبار؟ سيتم احتساب الأسئلة المتبقية كأخطاء."
        onRequestClose={() => session.setShowQuitModal(false)}
        actions={[
          { label: 'متابعة', variant: 'primary', onPress: () => session.setShowQuitModal(false) },
          { label: 'إنهاء', variant: 'secondary', onPress: session.quit },
        ]}
      />
      <DuaaModal
        visible={!started}
        scopeText={testScopeText(route.params, quranData)}
        formatText={testFormatText(route.params)}
        onStart={() => setStarted(true)}
        onCancel={() => navigation.goBack()}
      />
      <ChoiceModal {...session.noticeProps} />
      <ChoiceModal {...capture.confirmProps} />
      <MistakeSheet {...capture.sheetProps} />
    </TestScreenLayout>
  );
};

const styles = StyleSheet.create({
  timer: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: wp(10),
    paddingVertical: wp(6),
    paddingHorizontal: wp(10),
  },
  timerText: { fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.goldButton },
});

export default CustomTestScreen;
