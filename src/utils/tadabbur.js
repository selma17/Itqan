// Calculs du tadabbur, sans dépendance à React Native (testables avec node).
//
// Clés : « rk » = clé « s:a » dans la riwaya des tests, « hk » = clé dans la numérotation de حفص.
// Les textes (المختصر، الغريب، تدبر وعمل) et tout ce que l'utilisateur enregistre sont en hk ;
// l'affichage est toujours fait avec le numéro et le texte de la riwaya.
import { tokenize } from './mutashabihat';
import { addDays, diffDays } from './dates';

export const parseKey = (key) => key.split(':').map(Number);

// ── Textes d'une riwaya ───────────────────────────────────────────────────────
// map : contenu de src/data/tadabbur/map/<riwaya>.json
// sources : { tafsir, gharib, waqfat, actions }, des fonctions (fichiers chargés au premier usage)
// textOf(rk) : texte de la آية dans la riwaya
export const buildTadabbur = (map, sources, textOf) => {
  const rangeOf = (rk) => {
    const [s, a] = parseKey(rk);
    return map.v[s]?.[a - 1] ?? null;
  };
  // آية de la riwaya qui contient la آية hk.
  const toRiwaya = (hk) => {
    const [s, a] = parseKey(hk);
    const i = (map.v[s] || []).findIndex(([from, to]) => from <= a && a <= to);
    return i < 0 ? null : `${s}:${i + 1}`;
  };
  const toHafs = (rk) => {
    const range = rangeOf(rk);
    return range ? `${parseKey(rk)[0]}:${range[0]}` : null;
  };

  // Lignes [.., s, a1, a2, ..] rangées par sourate, avec leur rang dans le fichier.
  const bySurah = (rows, col) => {
    const out = {};
    rows.forEach((row, i) => { (out[row[col]] = out[row[col]] || []).push([row, i]); });
    return out;
  };
  let waqfatIndex = null;
  let actionsIndex = null;
  let actionsById = null;
  const waqfatRows = () => (waqfatIndex = waqfatIndex || bySurah(sources.waqfat(), 0));
  const actionRows = () => (actionsIndex = actionsIndex || bySurah(sources.actions(), 1));

  // Citation d'une waqfa, avec les mots de la riwaya.
  const quoteOf = (s, i) => {
    const [a1, w1, a2, w2] = map.w[i];
    const words = [];
    for (let a = a1; a <= a2; a++) {
      const ws = tokenize(textOf(`${s}:${a}`)).map(w => w.t);
      words.push(...ws.slice(a === a1 ? w1 : 0, a === a2 ? w2 + 1 : undefined));
    }
    return words.join(' ');
  };

  const waqfatOf = (rk) => {
    const range = rangeOf(rk);
    if (!range) return [];
    const [s] = parseKey(rk);
    return (waqfatRows()[s] || [])
      .filter(([[, a1, a2]]) => a1 <= range[1] && a2 >= range[0])
      .map(([[, , , text, source, question], i]) => ({ id: i, quote: quoteOf(s, i), text, source, question }));
  };

  const toAction = ([id, s, a1, , text, daily]) => ({ id, hk: `${s}:${a1}`, text, daily: !!daily });
  const actionsOf = (rk) => {
    const range = rangeOf(rk);
    if (!range) return [];
    return (actionRows()[parseKey(rk)[0]] || [])
      .filter(([[, , a1, a2]]) => a1 <= range[1] && a2 >= range[0])
      .map(([row]) => toAction(row));
  };
  const actionById = (id) => {
    if (!actionsById) actionsById = new Map(sources.actions().map(row => [row[0], row]));
    const row = actionsById.get(id);
    return row ? toAction(row) : null;
  };

  const tafsirOf = (rk) => {
    const range = rangeOf(rk);
    if (!range) return '';
    const [s] = parseKey(rk);
    const all = sources.tafsir();
    const parts = [];
    for (let a = range[0]; a <= range[1]; a++) if (all[`${s}:${a}`]) parts.push(all[`${s}:${a}`]);
    return parts.join('\n');
  };

  // Mots de la آية, en suites : { text, meaning } (meaning null = mot simple).
  const wordsOf = (rk) => {
    const tokens = tokenize(textOf(rk)).map(w => w.t);
    const gharib = sources.gharib();
    const out = [];
    let at = 0;
    (map.g[rk] || []).forEach(([from, to, hk, n]) => {
      if (from < at) return; // passage déjà couvert par l'explication précédente
      if (from > at) out.push({ text: tokens.slice(at, from).join(' '), meaning: null });
      out.push({ text: tokens.slice(from, to + 1).join(' '), meaning: gharib[hk][n][1] });
      at = to + 1;
    });
    if (at < tokens.length) out.push({ text: tokens.slice(at).join(' '), meaning: null });
    return out;
  };

  // Première question d'une waqfa de la آية : « سؤال اليوم ».
  const questionOf = (rk) => waqfatOf(rk).find(w => w.question)?.question ?? '';

  return {
    toHafs, toRiwaya, tafsirOf, wordsOf, waqfatOf, actionsOf, actionById, questionOf,
    // [rk] des آيات (de la riwaya) qui ont une question / une action « du jour ».
    questionKeys: () => {
      const keys = new Set();
      sources.waqfat().forEach(([s, a1, , , , question]) => {
        if (question) keys.add(toRiwaya(`${s}:${a1}`));
      });
      return keys;
    },
    dailyActions: () => sources.actions().filter(r => r[5]).map(r => ({ id: r[0], rk: toRiwaya(`${r[1]}:${r[2]}`) })),
  };
};

// ── Choix du jour ─────────────────────────────────────────────────────────────
// Une même آية, ou une même action, ne revient pas avant ce nombre de jours
// (sauf si tout a déjà été proposé : on reprend alors la plus ancienne).
export const NO_REPEAT_DAYS = 60;
// Notifications « عمل اليوم » programmées d'avance (aujourd'hui compris).
export const NOTIFIED_DAYS = 7;

// Choix stable pour un texte donné (même jour = même choix).
const hash = (text) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
};
const pick = (list, seed) => (list.length ? list[hash(seed) % list.length] : null);

// last(x) : dernier jour où x a été proposé, ou undefined.
const pickFresh = (list, last, day, seed) => {
  const fresh = list.filter(x => !last(x) || Math.abs(diffDays(last(x), day)) >= NO_REPEAT_DAYS);
  if (fresh.length) return pick(fresh, seed);
  return [...list].sort((a, b) => (last(a) < last(b) ? -1 : last(a) > last(b) ? 1 : 0))[0] ?? null;
};

// آية اليوم : d'abord les آيات de أخطاؤك à réviser, sinon une آية du نطاق qui a une question.
// due, scope : listes de hk ; shown : { hk: jour }.
export const pickDayVerse = ({ today, due, scope, shown }) => {
  const isFresh = (hk) => !shown[hk] || diffDays(shown[hk], today) >= NO_REPEAT_DAYS;
  const mistakes = due.filter(isFresh);
  if (mistakes.length) return pick(mistakes, today);
  return pickFresh(scope.length ? scope : due, hk => shown[hk], today, today);
};

// Actions d'aujourd'hui et des jours suivants. plan : { jour: id }.
// Une action déjà prévue reste tant qu'elle fait partie de la liste (pool : [id]) ;
// celle d'aujourd'hui reste toujours si elle a été choisie ou faite (keepToday).
export const planActions = ({ today, days, pool, plan, keepToday = false }) => {
  const allowed = new Set(pool);
  const next = {};
  const last = {};
  const use = (day, id) => {
    next[day] = id;
    if (!last[id] || last[id] < day) last[id] = day;
  };
  const end = addDays(today, days - 1);
  Object.keys(plan).sort().forEach(day => {
    if (day < today) {
      if (diffDays(day, today) < NO_REPEAT_DAYS) use(day, plan[day]);
    } else if (day <= end && (allowed.has(plan[day]) || (day === today && keepToday))) use(day, plan[day]);
  });
  for (let i = 0; i < days; i++) {
    const day = addDays(today, i);
    if (!next[day]) {
      const id = pickFresh(pool, x => last[x], day, `amal ${day}`);
      if (id) use(day, id);
    }
  }
  return next;
};

// « غيّر العمل » : une autre action pour aujourd'hui, pas encore proposée si possible.
// skipped : actions déjà écartées aujourd'hui.
export const otherAction = ({ pool, plan, today, skipped = [] }) => {
  const last = {};
  Object.entries(plan).forEach(([day, id]) => { if (!last[id] || last[id] < day) last[id] = day; });
  const out = new Set([...skipped, plan[today]]);
  const rest = pool.filter(id => !out.has(id));
  return pickFresh(rest.length ? rest : pool.filter(id => id !== plan[today]), x => last[x], today, `${today} ${skipped.length}`);
};

// ── Textes d'interface ────────────────────────────────────────────────────────
const plural = (n, [one, two, few, many]) => (n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`);
export const notesText = (n) => plural(n, ['خاطرة واحدة', 'خاطرتان', 'خواطر', 'خاطرة']);
export const actsText = (n) => `عملتَ ${n === 1 ? 'بآية واحدة' : n === 2 ? 'بآيتين' : `بـ ${plural(n, ['', '', 'آيات', 'آية'])}`} هذا الشهر`;

export const timeText = (h, m) => `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'صباحاً' : 'مساءً'}`;

// ── Journal (تدبّراتي) ────────────────────────────────────────────────────────
// Entrées : { key, type: 'note' | 'act' | 'seen', hk, at, text?, id? }, les plus récentes d'abord.
// Une آية « تأمّلت » n'a pas sa propre entrée si elle a déjà une خاطرة.
export const journalEntries = (data) => {
  const notes = Object.entries(data.notes).map(([hk, n]) => ({ key: `n${hk}`, type: 'note', hk, at: n.at, text: n.text }));
  const acts = Object.entries(data.acts).map(([id, days]) => ({
    key: `a${id}`, type: 'act', id, hk: id.split('#')[0], at: Math.max(...Object.values(days)),
  }));
  const seen = Object.entries(data.seen)
    .filter(([hk]) => !data.notes[hk])
    .map(([hk, at]) => ({ key: `s${hk}`, type: 'seen', hk, at }));
  return [...notes, ...acts, ...seen].sort((a, b) => b.at - a.at);
};

// آيات mises en pratique pendant le mois du jour donné.
export const actsThisMonth = (data, today) => {
  const month = today.slice(0, 7);
  const verses = new Set();
  Object.entries(data.acts).forEach(([id, days]) => {
    if (Object.keys(days).some(d => d.startsWith(month))) verses.add(id.split('#')[0]);
  });
  return verses.size;
};
