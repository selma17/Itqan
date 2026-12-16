import { useMemo, useState } from 'react';
import { useQuran } from '../../context/QuranContext';
import useVerseFontSize from '../../hooks/useVerseFontSize';
import useNoticeModal from '../../hooks/useNoticeModal';

// Séance de révision : les آيات de أخطاؤك (dues, ou celles d'un test qui vient de finir),
// dans l'ordre du mushaf. Même déroulé qu'un test : « اقرأ من قوله تعالى », puis أصبت / أخطأت.
// keys : ['sourate:آية', …]
const NO_KEYS = [];

const useReviewSession = (navigation, route) => {
  const { quranData } = useQuran();
  const { keys = NO_KEYS, mode = 'due' } = route.params || {};
  const verseFontSize = useVerseFontSize();
  const { notice, modalProps: noticeProps } = useNoticeModal();

  const questions = useMemo(() => {
    if (!quranData) return [];
    return keys
      .map(k => k.split(':').map(Number))
      .sort((x, y) => x[0] - y[0] || x[1] - y[1])
      .map(([s, a]) => {
        const v = quranData.versesDetailed[s]?.find(x => x.number === a);
        return v ? { surahNumber: s, surahName: quranData.getSurahName(s), verseNumber: a, text: v.text, page: v.page, juz: v.juz } : null;
      })
      .filter(Boolean);
  }, [quranData, keys]);

  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(null); // آية affichée si l'on a avancé avec التالية
  const [score, setScore] = useState(0);
  const [errors, setErrors] = useState(0);
  const [quitVisible, setQuitVisible] = useState(false);

  const prompt = questions[index] || null;
  const currentVerse = shown || prompt;

  const finish = (finalScore, finalErrors) =>
    navigation.replace('Results', { score: finalScore, errors: finalErrors, review: true, reviewMode: mode, nextSimilar: route.params?.nextSimilar });

  const answer = (isCorrect) => {
    const newScore = score + (isCorrect ? 1 : 0);
    const newErrors = errors + (isCorrect ? 0 : 1);
    setScore(newScore);
    setErrors(newErrors);
    if (index >= questions.length - 1) {
      finish(newScore, newErrors);
      return;
    }
    setIndex(index + 1);
    setShown(null);
  };

  // Avancer / reculer dans la sourate pour vérifier sa récitation.
  const move = (direction) => {
    if (!currentVerse || !quranData) return;
    const verses = quranData.versesDetailed[currentVerse.surahNumber] || [];
    const i = verses.findIndex(v => v.number === currentVerse.verseNumber);
    const target = verses[i + direction];
    if (!target) {
      notice('تنبيه', direction < 0 ? 'هذه هي أول آية في السورة' : 'هذه هي الآية الأخيرة في السورة');
      return;
    }
    setShown({ ...currentVerse, verseNumber: target.number, text: target.text, page: target.page, juz: target.juz });
  };

  return {
    ready: !!quranData,
    empty: !!quranData && questions.length === 0,
    title: mode === 'retry' ? 'إعادة الأخطاء' : 'مراجعة اليوم',
    currentVerse,
    questionNumber: index + 1,
    progress: { current: index + 1, total: questions.length },
    score,
    errors,
    verseFontSize,
    noticeProps,
    answerCorrect: () => answer(true),
    answerWrong: () => answer(false),
    previousVerse: () => move(-1),
    nextVerse: () => move(1),
    quitVisible,
    openQuit: () => setQuitVisible(true),
    closeQuit: () => setQuitVisible(false),
    // Les réponses déjà données restent enregistrées ; la question en cours n'est pas comptée.
    quit: () => {
      setQuitVisible(false);
      if (score + errors > 0) finish(score, errors);
      else navigation.goBack();
    },
  };
};

export default useReviewSession;
