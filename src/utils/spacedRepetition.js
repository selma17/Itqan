// Échelle de révision des آيات où l'on s'est trompé.
//
// Une faute place la آية sur la marche 0 : elle revient le lendemain.
// Chaque bonne réponse un jour où elle est due la fait monter d'une marche ;
// la marche n fixe le délai avant la révision suivante (REVIEW_INTERVALS[n] jours).
// Après la dernière marche, elle est « أتقنت » (mastered).
// Une bonne réponse avant la date prévue ne compte pas (sinon deux tests le même
// jour feraient monter plusieurs marches). Une erreur, elle, compte toujours :
// retour à la marche 0, révision le lendemain.
import { addDays } from './dates';

// Échelle courte pour ne pas décourager : 3 jours de suite, puis de plus en plus
// espacé, jusqu'à 14 jours au total après la faute.
// Faute le jour J → révisions à J+1, J+2, J+3, J+6, J+10, J+14 → أتقنت.
export const REVIEW_INTERVALS = [1, 1, 1, 3, 4, 4];
export const REVIEW_STEPS = REVIEW_INTERVALS.length;

// Entrée : { s, a, step, due, mastered, wrongCount, type, firstAt, lastWrongAt, lastReviewAt }
// step = nombre de révisions réussies depuis la dernière erreur (0 à REVIEW_STEPS).

export const isDue = (entry, today) => !!entry && !entry.mastered && entry.due <= today;

export const applyWrong = (entry, { s, a, today, type = null }) => ({
  s,
  a,
  firstAt: entry?.firstAt ?? today,
  wrongCount: (entry?.wrongCount ?? 0) + 1,
  // Une erreur sans type ne doit pas effacer le type connu d'une erreur précédente.
  type: type ?? entry?.type ?? null,
  step: 0,
  due: addDays(today, REVIEW_INTERVALS[0]),
  mastered: false,
  lastWrongAt: today,
  lastReviewAt: entry?.lastReviewAt ?? null,
});

// Renvoie la nouvelle entrée, ou l'entrée inchangée si la réponse ne compte pas.
export const applyCorrect = (entry, today) => {
  if (!isDue(entry, today)) return entry;
  const step = entry.step + 1;
  const mastered = step >= REVIEW_STEPS;
  return {
    ...entry,
    step,
    mastered,
    due: mastered ? null : addDays(today, REVIEW_INTERVALS[step]),
    lastReviewAt: today,
  };
};
