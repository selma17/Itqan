// Fautes du test en cours, gardées en mémoire pour l'écran des résultats
// (liste « أخطاء هذا الاختبار », ajout du type après coup, « أعد هذه الآيات »).
// Un nouveau test remplace la séance précédente.

let current = null;
const listeners = new Set();

const notify = () => listeners.forEach(l => l(current));

export const startTestSession = (riwaya) => {
  current = { id: Date.now(), riwaya, answered: 0, mistakes: [] };
  notify();
  return current.id;
};

export const getTestSession = () => current;

export const subscribeTestSession = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

// Renvoie true pour la première réponse de la séance (sert à compter les tests).
export const countAnswer = (sessionId) => {
  if (!current || current.id !== sessionId) return false;
  current.answered += 1;
  return current.answered === 1;
};

// mistake : { key, surahNumber, verseNumber, promptVerseNumber, type }
export const addSessionMistake = (sessionId, mistake) => {
  if (!current || current.id !== sessionId) return;
  current = { ...current, mistakes: [...current.mistakes, { ...mistake, index: current.mistakes.length }] };
  notify();
};

export const setSessionMistakeType = (index, type) => {
  if (!current) return;
  current = {
    ...current,
    mistakes: current.mistakes.map(m => (m.index === index ? { ...m, type } : m)),
  };
  notify();
};
