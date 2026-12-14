// Dates « jour local » au format YYYY-MM-DD.
// On travaille toujours en date locale (jamais toISOString, qui est en UTC) :
// une révision prévue « demain » doit tomber après minuit heure locale.

const pad = (n) => String(n).padStart(2, '0');

export const toDayKey = (date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// « YYYY-MM-DD » → Date à midi local (midi évite les surprises des changements d'heure).
export const fromDayKey = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};

export const addDays = (key, days) => {
  const date = fromDayKey(key);
  date.setDate(date.getDate() + days);
  return toDayKey(date);
};

// Nombre de jours de a à b (b - a).
export const diffDays = (a, b) => Math.round((fromDayKey(b) - fromDayKey(a)) / 86400000);

// Les n derniers jours, du plus ancien à aujourd'hui inclus.
export const lastDays = (n, today = toDayKey()) =>
  Array.from({ length: n }, (_, i) => addDays(today, i - (n - 1)));
