// Enregistre les réponses d'un test (statistiques et أخطاؤك) sans toucher à sa logique :
// l'écran passe ses propres actions (answerCorrect, answerWrong…) à ces fonctions,
// qui enregistrent la réponse puis les appellent telles quelles.
//
// - La آية posée (prompt) est la première affichée pour une question : les boutons
//   السابقة / التالية changent la آية affichée, pas la question.
// - « أصبت » fait avancer, dans أخطاؤك, la آية posée et les آيات affichées après elle
//   pendant la question (si elles sont dues).
// - « أخطأت » ouvre le panneau du type de faute ; la آية où l'on a trébuché est par
//   défaut celle affichée à ce moment. Toucher en dehors annule : rien n'est compté.
// - Les questions laissées sans réponse en quittant ne sont pas enregistrées.
import { useMemo, useRef, useState } from 'react';
import { useQuran } from '../context/QuranContext';
import { mistakeKey, recordAnswer } from '../services/progressStore';
import { addSessionMistake, countAnswer, startTestSession } from '../services/testSessionLog';
import { getVerseHizb } from '../utils/verseLookup';
import { recordError } from '../utils/errorReporting';
import { showMessage } from '../utils/notify';
import useAskFaultType from './useAskFaultType';
import { getMutashabihatIndex } from './useMutashabihat';
import { confusionOptions } from '../utils/mutashabihat';
import { recordConfusion } from '../services/similarStore';

const useMistakeCapture = ({ questionKey, currentVerse, review = false }) => {
  const { activeRiwaya, rawData, quranData } = useQuran();
  const [askType, setAskType] = useAskFaultType();

  const sessionRef = useRef(null);
  if (sessionRef.current === null) sessionRef.current = startTestSession(activeRiwaya);

  // آية posée pour la question en cours (fixée au premier affichage de la question),
  // et آيات affichées ensuite pendant cette question (التالية), dans l'ordre du mushaf.
  const promptRef = useRef({ key: undefined, verse: null, seen: new Map() });
  if (currentVerse && promptRef.current.key !== questionKey) {
    promptRef.current = { key: questionKey, verse: currentVerse, seen: new Map() };
  }
  if (currentVerse && promptRef.current.verse) {
    const p = promptRef.current.verse;
    const after = currentVerse.surahNumber > p.surahNumber
      || (currentVerse.surahNumber === p.surahNumber && currentVerse.verseNumber >= p.verseNumber);
    // Les آيات d'avant (السابقة) ne servent que d'indice : elles ne sont pas récitées.
    if (after) {
      promptRef.current.seen.set(mistakeKey(currentVerse.surahNumber, currentVerse.verseNumber), {
        surahNumber: currentVerse.surahNumber,
        verseNumber: currentVerse.verseNumber,
      });
    }
  }

  // Panneau : null ou { type, stumble: { surahNumber, verseNumber }, dontAsk, proceed }
  const [sheet, setSheet] = useState(null);
  // Confirmation simple quand le panneau est désactivé et que l'écran en demande une.
  const [confirmProceed, setConfirmProceed] = useState(null);

  // Dernière آية à laquelle on a répondu : { key, refText, correct } (bande « السؤال السابق »).
  const [previous, setPrevious] = useState(null);

  const record = (correct, { type = null, stumble = null } = {}) => {
    const prompt = promptRef.current.verse || currentVerse;
    if (!prompt) return;
    try {
      const firstOfTest = countAnswer(sessionRef.current) && !review;
      const promptInfo = {
        surahNumber: prompt.surahNumber,
        verseNumber: prompt.verseNumber,
        hizb: getVerseHizb(rawData, prompt.surahNumber, prompt.verseNumber),
      };
      const target = correct ? null : (stumble || promptInfo);
      const answered = target || promptInfo;
      setPrevious({
        key: mistakeKey(answered.surahNumber, answered.verseNumber),
        refText: `${quranData?.getSurahName(answered.surahNumber) ?? ''} ${answered.verseNumber}`,
        correct,
      });
      // Bonne réponse : la آية posée et celles révélées ensuite ont été récitées
      // sans faute ; celles qui sont dans أخطاؤك et dues avancent d'une marche.
      const covered = correct ? [promptInfo, ...promptRef.current.seen.values()] : [];
      recordAnswer(activeRiwaya, { prompt: promptInfo, stumble: target, correct, type, review, firstOfTest, covered });
      if (!correct) {
        addSessionMistake(sessionRef.current, {
          key: mistakeKey(target.surahNumber, target.verseNumber),
          surahNumber: target.surahNumber,
          verseNumber: target.verseNumber,
          promptSurahNumber: prompt.surahNumber,
          promptVerseNumber: prompt.verseNumber,
          type,
        });
      }
    } catch (e) {
      // L'enregistrement ne doit jamais bloquer le test.
      recordError(e, { source: 'recordAnswer' });
    }
  };

  // « أصبت » : enregistre puis exécute l'action d'origine.
  const correct = (proceed) => () => {
    record(true);
    proceed();
  };

  // « أخطأت ». needsConfirm : l'écran demandait une confirmation avant de compter la faute.
  const wrong = (proceed, { needsConfirm = false } = {}) => () => {
    if (!currentVerse) return;
    if (askType) {
      setSheet({
        type: null,
        stumble: { surahNumber: currentVerse.surahNumber, verseNumber: currentVerse.verseNumber },
        dontAsk: false,
        similarWith: null,
        proceed,
      });
      return;
    }
    if (needsConfirm) {
      setConfirmProceed(() => proceed);
      return;
    }
    record(false, { stumble: currentVerse });
    proceed();
  };

  // Réponse donnée dans la fenêtre de sortie (« هل أجبت بشكل صحيح؟ »).
  const answerOnQuit = (isCorrect, proceed) => () => {
    record(isCorrect, { stumble: isCorrect ? null : currentVerse });
    proceed();
  };

  const closeSheet = () => setSheet(null);

  const submitSheet = (withType) => {
    if (!sheet) return;
    const { proceed, stumble, type, dontAsk, similarWith } = sheet;
    setSheet(null);
    if (dontAsk) {
      setAskType(false);
      showMessage('يمكنك إعادة تفعيل السؤال من الإعدادات');
    }
    record(false, { type: withType ? type : null, stumble });
    // « متشابه » : le groupe de la آية entre dans متشابهاتي (المتشابهات), avec la آية confondue si connue.
    if (withType && type === 'similar' && similar?.groupIds.length) {
      try {
        const chosen = similar.options.find(o => o.key === similarWith);
        recordConfusion(activeRiwaya, chosen ? [chosen.groupId] : similar.groupIds, {
          from: mistakeKey(stumble.surahNumber, stumble.verseNumber),
          to: chosen ? chosen.key : null,
        });
      } catch (e) {
        recordError(e, { source: 'recordConfusion' });
      }
    }
    proceed();
  };

  // Autres آيات des groupes de la آية où l'on a trébuché (bloc « مع أي آية خلطت؟ »).
  const stumbleKey = sheet ? mistakeKey(sheet.stumble.surahNumber, sheet.stumble.verseNumber) : null;
  const similar = useMemo(() => {
    if (!stumbleKey || !quranData) return null;
    const index = getMutashabihatIndex(activeRiwaya, rawData);
    const textOf = (key) => {
      const [s, a] = key.split(':').map(Number);
      return quranData.getVerseText(s, a) ?? '';
    };
    const refOf = (key) => {
      const [s, a] = key.split(':').map(Number);
      return `${quranData.getSurahName(s)} ${a}`;
    };
    return confusionOptions(index, stumbleKey, textOf, refOf);
  }, [stumbleKey, quranData, rawData, activeRiwaya]);

  const versesCount = (surahNumber) => quranData?.versesDetailed?.[surahNumber]?.length ?? 0;
  const moveStumble = (delta) =>
    setSheet(s => {
      if (!s) return s;
      const verseNumber = s.stumble.verseNumber + delta;
      if (verseNumber < 1 || verseNumber > versesCount(s.stumble.surahNumber)) return s;
      return { ...s, stumble: { ...s.stumble, verseNumber }, similarWith: null };
    });

  const location = useMemo(() => {
    if (!sheet) return null;
    const { surahNumber, verseNumber } = sheet.stumble;
    return {
      title: `${quranData?.getSurahName(surahNumber) ?? ''} · آية ${verseNumber}`,
      text: quranData?.getVerseText(surahNumber, verseNumber) ?? '',
      canPrevious: verseNumber > 1,
      canNext: verseNumber < versesCount(surahNumber),
      onPrevious: () => moveStumble(-1),
      onNext: () => moveStumble(1),
    };
  }, [sheet, quranData]);

  const sheetProps = {
    visible: !!sheet,
    selectedType: sheet?.type ?? null,
    onSelectType: (type) => setSheet(s => (s ? { ...s, type } : s)),
    location,
    similar: similar?.options.length
      ? {
        options: similar.options,
        value: sheet?.similarWith ?? null,
        onSelect: (key) => setSheet(s => (s ? { ...s, similarWith: key } : s)),
      }
      : null,
    dontAsk: { value: !!sheet?.dontAsk, onToggle: () => setSheet(s => (s ? { ...s, dontAsk: !s.dontAsk } : s)) },
    primaryLabel: 'سجّل وتابع',
    onPrimary: () => submitSheet(true),
    secondaryLabel: 'تخطّ',
    onSecondary: () => submitSheet(false),
    onClose: closeSheet,
  };

  const confirmProps = {
    visible: !!confirmProceed,
    title: 'تأكيد',
    message: 'هل نسيت هذا الموضع ؟',
    onRequestClose: () => setConfirmProceed(null),
    icon: 'help',
    actions: [
      { label: 'إلغاء', variant: 'secondary', onPress: () => setConfirmProceed(null) },
      {
        label: 'نعم',
        variant: 'error',
        onPress: () => {
          const proceed = confirmProceed;
          setConfirmProceed(null);
          record(false, { stumble: currentVerse });
          proceed?.();
        },
      },
    ],
  };

  return { correct, wrong, answerOnQuit, previous, sheetProps, confirmProps };
};

export default useMistakeCapture;
