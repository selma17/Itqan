import React from 'react';
import TestScreenLayout from '../../components/test/TestScreenLayout';
import ChoiceModal from '../../components/test/ChoiceModal';
import LoadingView from '../../components/LoadingView';
import useTestSession from './useTestSession';

const TestScreen = ({ navigation, route }) => {
  const session = useTestSession(navigation, route);
  const { currentVerse } = session;

  if (!session.ready) return null;
  if (session.loading) return <LoadingView message="جارٍ تحميل الأسئلة..." />;
  if (!currentVerse) return <LoadingView spinner={false} message="لا توجد آيات متاحة" />;

  return (
    <TestScreenLayout
      onBack={session.backToMain}
      progress={session.progress}
      correct={session.score}
      wrong={session.errors}
      question={{
        badge: session.questionNumber,
        surahName: currentVerse.surahName,
        verseNumber: currentVerse.verseNumber,
        showSurahName: session.showSurahName,
        text: currentVerse.text,
        fontSize: session.verseFontSize,
        footerItems: [
          `الآية ${currentVerse.verseNumber}`,
          `الصفحة ${currentVerse.page || '-'}`,
          `الجزء ${currentVerse.juz || '-'}`,
        ],
      }}
      actions={{
        onWrong: session.answerWrong,
        onCorrect: session.answerCorrect,
        correctLabel: 'أصبت، سؤال جديد',
        onPrevious: session.previousVerse,
        onNext: session.nextVerse,
        onQuit: () => session.setShowQuitModal(true),
      }}
    >
      <ChoiceModal
        visible={session.showQuitModal}
        title="تأكيد الخروج"
        message="هل تريد إنهاء الاختبار؟"
        onRequestClose={() => session.setShowQuitModal(false)}
        actions={[
          { label: 'متابعة', variant: 'primary', onPress: () => session.setShowQuitModal(false) },
          { label: 'إنهاء', variant: 'secondary', onPress: session.quit },
        ]}
      />
    </TestScreenLayout>
  );
};

export default TestScreen;
