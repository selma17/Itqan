// Calculs affichés par إحصائياتي, la carte des réglages et أخطاؤك,
// à partir de la progression enregistrée (voir services/progressStore).
import { addDays, lastDays, toDayKey } from './dates';
import { isDue, REVIEW_STEPS } from './spacedRepetition';

export const PERIODS = { week: 7, month: 30, all: null };

const pct = (q, ok) => (q > 0 ? Math.round((ok / q) * 100) : null);

const sumDays = (days, keys) =>
  keys.reduce(([q, ok], k) => {
    const [dq, dok] = days[k] || [0, 0];
    return [q + dq, ok + dok];
  }, [0, 0]);

// Jours d'activité consécutifs jusqu'à aujourd'hui. Si l'on n'a encore rien fait
// aujourd'hui, la série d'hier reste valable jusqu'à minuit.
export const computeStreak = (days, today = toDayKey()) => {
  const active = (k) => (days[k]?.[0] ?? 0) > 0;
  let day = active(today) ? today : addDays(today, -1);
  let streak = 0;
  while (active(day)) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
};

export const computeBestStreak = (days) => {
  const keys = Object.keys(days).filter(k => days[k][0] > 0).sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const k of keys) {
    run = prev && addDays(prev, 1) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
};

// Taux de réussite, nombre de questions et évolution sur la période.
// period : 'week' | 'month' | 'all'. delta : écart en points avec la période précédente.
export const periodSummary = (days, period, today = toDayKey()) => {
  const length = PERIODS[period];
  if (!length) {
    const [q, ok] = sumDays(days, Object.keys(days));
    return { questions: q, percentage: pct(q, ok), delta: null };
  }
  const current = lastDays(length, today);
  const previous = lastDays(length, addDays(today, -length));
  const [q, ok] = sumDays(days, current);
  const [pq, pok] = sumDays(days, previous);
  const percentage = pct(q, ok);
  const before = pct(pq, pok);
  return { questions: q, percentage, delta: percentage != null && before != null ? percentage - before : null };
};

// Barres du graphique : une par jour (null = aucun test ce jour-là).
export const dailyBars = (days, count, today = toDayKey()) =>
  lastDays(count, today).map(k => ({ day: k, percentage: pct(...(days[k] || [0, 0])) }));

// Niveau d'une zone (hizb, sourate) selon son taux de réussite.
export const masteryLevel = (percentage) => {
  if (percentage == null) return 'none';
  if (percentage >= 90) return 'mastered';
  if (percentage >= 80) return 'good';
  if (percentage >= 65) return 'review';
  return 'weak';
};

export const hizbMap = (hizbs, total = 60) =>
  Array.from({ length: total }, (_, i) => {
    const [q, ok] = hizbs[i + 1] || [0, 0];
    const percentage = pct(q, ok);
    return { hizb: i + 1, questions: q, percentage, level: masteryLevel(percentage) };
  });

// Zones avec assez de questions pour être jugées.
const MIN_QUESTIONS = 5;
// Une sourate « تحتاج عناية » sous ce taux de bonnes réponses.
export const WEAK_BELOW = 70;

const ranked = (map) =>
  Object.entries(map)
    .filter(([, [q]]) => q >= MIN_QUESTIONS)
    .map(([n, [q, ok]]) => ({ number: Number(n), questions: q, percentage: pct(q, ok) }));

export const weakestSurahs = (surahs, limit = 3) =>
  ranked(surahs)
    .filter(s => s.percentage < WEAK_BELOW)
    .sort((a, b) => a.percentage - b.percentage || b.questions - a.questions)
    .slice(0, limit);

export const weakestSurah = (surahs) => weakestSurahs(surahs, 1)[0] || null;

export const strongestHizb = (hizbs) =>
  ranked(hizbs).sort((a, b) => b.percentage - a.percentage || b.questions - a.questions)[0] || null;

// Répartition des fautes par type, en % du total des fautes typées.
export const faultBreakdown = (faults, types) => {
  const total = types.reduce((s, t) => s + (faults[t.id] || 0), 0);
  return types
    .map(t => ({ ...t, count: faults[t.id] || 0, percentage: total ? Math.round(((faults[t.id] || 0) / total) * 100) : 0 }))
    .sort((a, b) => b.count - a.count);
};

// أخطاؤك : listes « à réviser », « toutes », « أتقنت », dans l'ordre du mushaf.
export const splitMistakes = (mistakes, today = toDayKey()) => {
  const all = Object.entries(mistakes)
    .map(([key, m]) => ({ key, ...m }))
    .sort((x, y) => x.s - y.s || x.a - y.a);
  return {
    due: all.filter(m => isDue(m, today)),
    active: all.filter(m => !m.mastered),
    mastered: all.filter(m => m.mastered),
  };
};

export const dueCount = (mistakes, today = toDayKey()) =>
  Object.values(mistakes).filter(m => isDue(m, today)).length;

export { REVIEW_STEPS };
