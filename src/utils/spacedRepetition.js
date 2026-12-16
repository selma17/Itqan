// Échelle de révision des آيات où l'on s'est trompé.
//
// Une faute place la آية sur la marche 0 : elle revient le lendemain.
// Chaque bonne réponse un jour où elle est due la fait monter d'une marche ;
// la marche n fixe le délai avant la révision suivante (reviewIntervals()[n] jours).
// Après la dernière marche, elle est « أتقنت » (mastered).
// Une bonne réponse avant la date prévue ne compte pas (sinon deux tests le même
// jour feraient monter plusieurs marches). Une erreur, elle, compte toujours :
// retour à la marche 0, révision le lendemain.
import { addDays } from './dates';

// وتيرة المراجعة, choisie dans الإعدادات (services/reviewPace).
// days = jours entre la faute et أتقنت quand chaque révision est faite à temps.
// Ex. عادية : faute à J → révisions à J+1, J+2, J+4, J+6, J+9 → أتقنت.
export const REVIEW_PACES = {
  fast: { label: 'سريعة', days: 5, intervals: [1, 1, 1, 2] },
  normal: { label: 'عادية', days: 9, intervals: [1, 1, 2, 2, 3] },
  strong: { label: 'متينة', days: 14, intervals: [1, 1, 1, 3, 4, 4] },
};
export const DEFAULT_PACE = 'normal';

let intervals = REVIEW_PACES[DEFAULT_PACE].intervals;
export const setReviewPace = (id) => {
  intervals = (REVIEW_PACES[id] || REVIEW_PACES[DEFAULT_PACE]).intervals;
};
export const reviewIntervals = () => intervals;
// Nombre de révisions réussies pour أتقنت. Après un changement de وتيرة vers une
// échelle plus courte, une آية déjà plus haut passe أتقنت à sa prochaine révision.
export const reviewSteps = () => intervals.length;

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const ar = (n) => String(n).replace(/\d/g, d => AR_DIGITS[d]);
const daysText = (d) => `${ar(d)} ${d > 10 ? 'يوما' : 'أيام'}`;

// Phrase d'aide affichée sous le réglage et dans أخطاؤك.
export const paceText = (id) => {
  const p = REVIEW_PACES[id] || REVIEW_PACES[DEFAULT_PACE];
  return `${ar(p.intervals.length)} مراجعات صحيحة خلال ${daysText(p.days)}`;
};

// Entrée : { s, a, step, due, mastered, wrongCount, type, firstAt, lastWrongAt, lastReviewAt }
// step = nombre de révisions réussies depuis la dernière erreur (0 à reviewSteps()).

export const isDue = (entry, today) => !!entry && !entry.mastered && entry.due <= today;

export const applyWrong = (entry, { s, a, today, type = null }) => ({
  s,
  a,
  firstAt: entry?.firstAt ?? today,
  wrongCount: (entry?.wrongCount ?? 0) + 1,
  // Une erreur sans type ne doit pas effacer le type connu d'une erreur précédente.
  type: type ?? entry?.type ?? null,
  step: 0,
  due: addDays(today, intervals[0]),
  mastered: false,
  lastWrongAt: today,
  lastReviewAt: entry?.lastReviewAt ?? null,
});

// Renvoie la nouvelle entrée, ou l'entrée inchangée si la réponse ne compte pas.
export const applyCorrect = (entry, today) => {
  if (!isDue(entry, today)) return entry;
  const step = entry.step + 1;
  const mastered = step >= intervals.length;
  return {
    ...entry,
    step,
    mastered,
    due: mastered ? null : addDays(today, intervals[step]),
    lastReviewAt: today,
  };
};
