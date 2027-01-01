import React from 'react';
import TestScreenLayout from '../../components/test/TestScreenLayout';
import ChoiceModal from '../../components/test/ChoiceModal';
import LoadingView from '../../components/LoadingView';
import MistakeSheet from '../../components/test/MistakeSheet';
import useMistakeCapture from '../../hooks/useMistakeCapture';
import useReviewSession from './useReviewSession';

const ReviewScreen = ({ navigation, route }) => {
  const session = useReviewSession(navigation, route);
  const { currentVerse } = session;
  const capture = useMistakeCapture({ questionKey: session.questionNumber, currentVerse, review: true });

  if (!session.ready) return null;
  if (session.empty || !currentVerse) return <LoadingView spinner={false} message="لا توجد آيات للمراجعة" />;

  return (
    <TestScreenLayout
      title={session.title}
      onBack={session.openQuit}
      progress={session.progress}
      correct={session.score}
      wrong={session.errors}
      previous={capture.previous}
      question={{
        badge: session.questionNumber,
        surahName: currentVerse.surahName,
        verseNumber: currentVerse.verseNumber,
        showSurahName: true,
        text: currentVerse.text,
        fontSize: session.verseFontSize,
        footerItems: [
          `الآية ${currentVerse.verseNumber}`,
          `الصفحة ${currentVerse.page || '-'}`,
          `الجزء ${currentVerse.juz || '-'}`,
        ],
      }}
      actions={{
        onWrong: capture.wrong(session.answerWrong),
        onCorrect: capture.correct(session.answerCorrect),
        correctLabel: session.progress.current === session.progress.total ? 'أصبت، إنهاء' : 'أصبت، التالية',
        onPrevious: session.previousVerse,
        onNext: session.nextVerse,
        onQuit: session.openQuit,
      }}
    >
      <ChoiceModal
        visible={session.quitVisible}
        title="إنهاء المراجعة"
        message="الإجابات السابقة محفوظة، ولن يحتسب السؤال الحالي."
        onRequestClose={session.closeQuit}
        actions={[
          { label: 'متابعة', variant: 'primary', onPress: session.closeQuit },
          { label: 'إنهاء', variant: 'secondary', onPress: session.quit },
        ]}
      />
      <ChoiceModal {...session.noticeProps} />
      <MistakeSheet {...capture.sheetProps} />
    </TestScreenLayout>
  );
};

export default ReviewScreen;
