import React, { useState } from 'react';
import TestScreenLayout from '../../components/test/TestScreenLayout';
import ChoiceModal from '../../components/test/ChoiceModal';
import LoadingView from '../../components/LoadingView';
import MistakeSheet from '../../components/test/MistakeSheet';
import useMistakeCapture from '../../hooks/useMistakeCapture';
import useTestSession from './useTestSession';
import DuaaModal from '../../components/test/DuaaModal';
import { testScopeText, testFormatText } from '../../utils/testSummary';
import { useQuran } from '../../context/QuranContext';

const TestScreen = ({ navigation, route }) => {
  const [started, setStarted] = useState(false);
  const { quranData } = useQuran();
  const session = useTestSession(navigation, route);
  const { currentVerse } = session;
  // Enregistrement des réponses (statistiques, أخطاؤك) autour des actions du test.
  const capture = useMistakeCapture({ questionKey: session.questionNumber, currentVerse });

  if (!session.ready) return null;
  if (session.loading) return <LoadingView message="جارٍ تحميل الأسئلة..." />;
  if (!currentVerse) return <LoadingView spinner={false} message="لا توجد آيات متاحة" />;

  // Une seule fenêtre dont le contenu change selon l'étape de sortie.
  const quitModals = {
    confirm: {
      title: 'تأكيد الخروج',
      message: 'هل تريد إنهاء الاختبار؟',
      actions: [
        { label: 'متابعة', variant: 'primary', onPress: session.closeQuit },
        { label: 'إنهاء', variant: 'secondary', onPress: session.quit },
      ],
    },
    count: {
      title: 'السؤال الحالي',
      message: 'هل تريد احتساب السؤال الحالي؟',
      actions: [
        { label: 'نعم', variant: 'primary', onPress: session.askCurrentAnswer },
        { label: 'لا', variant: 'secondary', onPress: session.quitWithoutCounting },
      ],
    },
    correct: {
      title: 'هل أجبت بشكل صحيح؟',
      actions: [
        { label: 'نعم', variant: 'success', onPress: capture.answerOnQuit(true, () => session.quitWithAnswer(true)) },
        { label: 'لا', variant: 'error', onPress: capture.answerOnQuit(false, () => session.quitWithAnswer(false)) },
      ],
    },
  };
  const quitModalProps = {
    visible: !!session.quitStep,
    onRequestClose: session.closeQuit,
    ...quitModals[session.quitStep ?? 'confirm'],
  };

  return (
    <TestScreenLayout
      onBack={session.openQuit}
      progress={session.progress}
      correct={session.score}
      wrong={session.errors}
      previous={capture.previous}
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
        onWrong: capture.wrong(session.answerWrong),
        onCorrect: capture.correct(session.answerCorrect),
        correctLabel: 'أصبت، سؤال جديد',
        onPrevious: session.previousVerse,
        onNext: session.nextVerse,
        onQuit: session.openQuit,
      }}
    >
      <DuaaModal
        visible={!started}
        scopeText={testScopeText(route.params, quranData)}
        formatText={testFormatText(route.params)}
        onStart={() => setStarted(true)}
        onCancel={() => navigation.goBack()}
      />
      <ChoiceModal {...quitModalProps} />
      <ChoiceModal {...session.noticeProps} />
      <MistakeSheet {...capture.sheetProps} />
    </TestScreenLayout>
  );
};

export default TestScreen;
