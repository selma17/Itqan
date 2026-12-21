// Calculs des المتشابهات, sans dépendance à React Native (testables avec node).
//
// Les fichiers de données ne donnent que l'appartenance des آيات aux groupes.
// Les mots qui diffèrent et les questions du quiz sont calculés ici à partir du
// texte de la riwaya chargée : l'affichage est toujours celui du mushaf de l'app.

// ── Normalisation (mêmes règles que scripts/mutashabihat/generate.py) ──────────
const DIAC = /[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿـ ]/g;
const ARABIC_DIGITS = /^[٠-٩۰-۹0-9]+$/;

export const normalizeWord = (word) =>
  word
    .replace(DIAC, '')
    .replace(/[ٱأإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ء/g, '')
    .replace(/[^ء-ي]/g, '');

// Mots d'une آية : { t: texte affiché, n: forme normalisée ('' pour un signe seul, ex. ۞) }.
// Le numéro de la آية en fin de texte est retiré.
export const tokenize = (text) =>
  (text || '')
    .replace(/ /g, ' ')
    .split(/\s+/)
    .filter(w => w && !ARABIC_DIGITS.test(w))
    .map(t => ({ t, n: normalizeWord(t) }));

export const verseKey = (s, a) => `${s}:${a}`;

// ── Index des groupes d'une riwaya ─────────────────────────────────────────────
// file : contenu de src/data/mutashabihat/<riwaya>.json
// hasVerse(s, a) : vrai si la آية existe dans les données chargées.
// Chaque groupe a un type (kind) : voir KIND_ORDER. Les répétitions exactes ('r') sont dans
// la liste mais pas dans byVerse (« مع أي آية خلطت؟ » ne propose pas une آية identique).
export const KIND_ORDER = ['s', 'e', 'f', 'm', 'r'];

export const buildIndex = (file, hasVerse = () => true) => {
  const groups = [];
  const byId = {};
  const byVerse = {};
  (file?.groups || []).forEach(g => {
    const verses = (g.v || []).filter(([s, a]) => hasVerse(s, a)).map(([s, a]) => ({ s, a, key: verseKey(s, a) }));
    if (verses.length < 2) return;
    const kind = g.k || (g.t === 'r' ? 'r' : 'm');
    const group = { id: g.id, verses, kind, repeat: kind === 'r' };
    groups.push(group);
    byId[group.id] = group;
    if (group.repeat) return;
    verses.forEach(v => { (byVerse[v.key] = byVerse[v.key] || []).push(group.id); });
  });
  return { groups, byId, byVerse };
};

// ── Alignement mot à mot (plus longue sous-suite commune) ──────────────────────
// a, b : tableaux de formes normalisées. Renvoie les paires [i, j] alignées, dans l'ordre.
export const alignWords = (a, b) => {
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] && a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const pairs = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] && a[i] === b[j]) { pairs.push([i, j]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return pairs;
};

// Mots de chaque آية du groupe, avec diff: true pour ceux qui ne se retrouvent
// dans aucune autre آية du groupe (ce sont eux qui distinguent la آية).
// verses : [{ key, text }] → [{ key, words: [{ t, diff }] }]
export const markDifferences = (verses) => {
  const toks = verses.map(v => tokenize(v.text));
  const norms = toks.map(ws => ws.map(w => w.n));
  return verses.map((v, x) => {
    // Un mot est commun s'il se retrouve, aligné, dans TOUTES les autres آيات du groupe :
    // un mot partagé avec une seule autre (أبى dans البقرة et طه) reste un repère.
    const hits = new Array(toks[x].length).fill(0);
    norms.forEach((other, y) => {
      if (y === x) return;
      alignWords(norms[x], other).forEach(([i]) => { hits[i] += 1; });
    });
    const others = verses.length - 1;
    return { key: v.key, words: toks[x].map((w, i) => ({ t: w.t, n: w.n, diff: !!w.n && hits[i] < others })) };
  });
};

// ── Vue en branches (types 's', 'e' et 'f') ────────────────────────────────────
// Le passage commun à toutes les آيات (début, ou fin pour 'f') est montré une fois,
// puis chaque suite différente avec les آيات qui la partagent.
// marked : sortie de markDifferences → { stem, cut, branches: [{ keys, text }] } ou null.
const commonCount = (lists) => {
  let n = 0;
  while (lists.every(l => l.length > n) && new Set(lists.map(l => l[n].n)).size === 1) n++;
  return n;
};

export const branchesOf = (marked, kind) => {
  if (!['s', 'e', 'f'].includes(kind) || marked.length < 2) return null;
  const fromEnd = kind === 'f';
  const lists = marked.map(m => {
    const ws = m.words.filter(w => w.n);
    return fromEnd ? [...ws].reverse() : ws;
  });
  const n = commonCount(lists);
  if (n < 2) return null;
  const stemWords = lists[0].slice(0, n);
  const byRest = new Map();
  lists.forEach((ws, i) => {
    const rest = ws.slice(n);
    const ordered = fromEnd ? [...rest].reverse() : rest;
    const k = ordered.map(w => w.n).join(' ');
    if (!byRest.has(k)) byRest.set(k, { keys: [], text: ordered.map(w => w.t).join(' ') });
    byRest.get(k).keys.push(marked[i].key);
  });
  const stem = (fromEnd ? [...stemWords].reverse() : stemWords).map(w => w.t).join(' ');
  return { stem, fromEnd, branches: [...byRest.values()] };
};

// ── Nature de la différence (type 'm', deux آيات) ──────────────────────────────
// 'swap' : un mot à la place d'un autre (إبدال) ; 'extra' : un mot en plus (زيادة ونقص) ;
// 'order' : les mêmes mots dans un autre ordre (تقديم وتأخير) ; null sinon.
export const diffKind = (marked) => {
  if (marked.length !== 2) return null;
  const [a, b] = marked.map(m => m.words.filter(w => w.n));
  const extraA = a.filter(w => w.diff).length;
  const extraB = b.filter(w => w.diff).length;
  if (!extraA && !extraB) return null;
  const sorted = (ws) => ws.map(w => w.n).sort().join(' ');
  if (sorted(a) === sorted(b)) return 'order';
  if (!extraA || !extraB) return 'extra';
  return 'swap';
};

// Premier mot qui distingue la آية (étiquette de la carte), ou null.
export const keyWord = (marked) => marked.words.find(w => w.diff)?.t ?? null;

// ── Quiz « ما التتمة؟ » ─────────────────────────────────────────────────────────
// Pour la آية cible, on cherche l'endroit où elle se sépare des autres après le plus
// long passage commun : c'est là que l'on bifurque. On montre le texte jusque-là,
// puis on propose la suite de chaque آية qui arrive au même endroit.
const CHOICE_WORDS = 3;
const MAX_CHOICES = 4;
const STEM_WORDS = 10;
const MIN_RUN = 2;

const joinWords = (ws) => ws.map(w => w.t).join(' ');
const normKey = (ws) => ws.map(w => w.n).filter(Boolean).join(' ');

// Fins de passages communs entre a (cible) et b : [{ i: index dans a après le passage,
// j: index dans b après le passage, run: longueur }], seulement là où les suites diffèrent.
const forks = (a, b) => {
  const pairs = alignWords(a, b);
  const out = [];
  let run = 0;
  pairs.forEach(([i, j], k) => {
    run = k > 0 && pairs[k - 1][0] === i - 1 && pairs[k - 1][1] === j - 1 ? run + 1 : 1;
    const next = pairs[k + 1];
    const continues = next && next[0] === i + 1 && next[1] === j + 1;
    if (!continues && i + 1 < a.length) out.push({ i: i + 1, j: j + 1, run });
  });
  return out;
};

// Début propre à chaque آية, avant son premier passage commun (au moins START_RUN mots)
// avec la cible : pour les آيات qui ne diffèrent que par leur début.
const START_RUN = 3;
const leadBefore = (a, b) => {
  const pairs = alignWords(a, b);
  for (let k = 0; k + START_RUN - 1 < pairs.length; k++) {
    const [i0, j0] = pairs[k];
    let ok = true;
    for (let r = 1; r < START_RUN; r++) {
      const p = pairs[k + r];
      if (p[0] !== i0 + r || p[1] !== j0 + r) { ok = false; break; }
    }
    if (ok) return i0 > 0 && j0 > 0 ? { i: i0, j: j0 } : null;
  }
  return null;
};

// target : { key, text } ; others : [{ key, text }]
// Renvoie null si aucune question exploitable, sinon
//   { mode: 'next', key, stem, stemCut, choices }   « ما التتمة؟ » : le texte, puis la suite
//   { mode: 'start', key, after, afterCut, choices } « كيف تبدأ؟ » : le début, puis le texte
// choices : [{ key, text, correct }] (non mélangés, la bonne réponse en premier).
export const buildQuestion = (target, others) => {
  const tw = tokenize(target.text).filter(w => w.n);
  const tn = tw.map(w => w.n);
  const parsed = others.map(o => {
    const ow = tokenize(o.text).filter(w => w.n);
    return { other: o, words: ow, norms: ow.map(w => w.n) };
  });

  const candidates = [];
  parsed.forEach(p => {
    forks(tn, p.norms).forEach(f => {
      if (f.run >= MIN_RUN && f.j < p.words.length) candidates.push({ ...f, other: p.other, words: p.words });
    });
  });

  if (candidates.length) {
    // Bifurcation retenue : celle qui suit le plus long passage commun.
    const best = candidates.reduce((x, y) => (y.run > x.run || (y.run === x.run && y.i < x.i) ? y : x));
    const at = best.i;
    const answerWords = tw.slice(at, at + CHOICE_WORDS);
    const seen = new Set([normKey(answerWords)]);
    const choices = [{ key: target.key, text: joinWords(answerWords), correct: true }];
    candidates
      .filter(c => c.i === at)
      .sort((x, y) => y.run - x.run)
      .forEach(c => {
        if (choices.length >= MAX_CHOICES) return;
        const ws = c.words.slice(c.j, c.j + CHOICE_WORDS);
        const k = normKey(ws);
        if (!k || seen.has(k)) return;
        seen.add(k);
        choices.push({ key: c.other.key, text: joinWords(ws), correct: false });
      });
    if (choices.length >= 2) {
      const stemWords = tw.slice(0, at);
      const stemCut = stemWords.length > STEM_WORDS;
      return {
        mode: 'next',
        key: target.key,
        stem: joinWords(stemCut ? stemWords.slice(-STEM_WORDS) : stemWords),
        stemCut,
        choices,
      };
    }
  }

  // Sinon : les آيات se rejoignent après un début différent.
  const starts = parsed.map(p => ({ ...p, lead: leadBefore(tn, p.norms) })).filter(p => p.lead);
  if (!starts.length) return null;
  const at = starts[0].lead.i;
  const lead = (ws, end) => ws.slice(Math.max(0, end - CHOICE_WORDS - 1), end);
  const answerWords = lead(tw, at);
  const seen = new Set([normKey(answerWords)]);
  const choices = [{ key: target.key, text: joinWords(answerWords), correct: true }];
  starts.filter(p => p.lead.i === at).forEach(p => {
    if (choices.length >= MAX_CHOICES) return;
    const ws = lead(p.words, p.lead.j);
    const k = normKey(ws);
    if (!k || seen.has(k)) return;
    seen.add(k);
    choices.push({ key: p.other.key, text: joinWords(ws), correct: false });
  });
  if (choices.length < 2) return null;
  const afterWords = tw.slice(at);
  const afterCut = afterWords.length > STEM_WORDS;
  return {
    mode: 'start',
    key: target.key,
    after: joinWords(afterCut ? afterWords.slice(0, STEM_WORDS) : afterWords),
    afterCut,
    choices,
  };
};

// Fin d'une آية (contexte du quiz) : ses derniers mots.
export const tailOf = (text, count = 8) => {
  const ws = tokenize(text);
  return { text: ws.slice(-count).map(w => w.t).join(' '), cut: ws.length > count };
};

// Mélange stable pour un même jour (pas de saut des réponses au re-rendu).
export const shuffleWithSeed = (list, seedText) => {
  let seed = 0;
  for (let i = 0; i < seedText.length; i++) seed = (seed * 31 + seedText.charCodeAt(i)) >>> 0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

// Groupes dont au moins deux آيات sont dans les ahzab mémorisés.
// hizbOf(key) → numéro de hizb ; hizbs : Set des ahzab mémorisés.
export const inScope = (group, hizbs, hizbOf) =>
  group.verses.filter(v => hizbs.has(hizbOf(v.key))).length >= 2;

// Choix « مع أي آية خلطت؟ » pour une آية : les autres آيات de ses groupes, chacune avec
// un extrait autour du premier mot qui la distingue de la آية récitée.
// Renvoie { options: [{ key, ref, text, groupId }], groupIds }.
export const confusionOptions = (index, key, textOf, refOf, max = 3) => {
  const groupIds = index?.byVerse[key] ?? [];
  const options = [];
  const seen = new Set([key]);
  groupIds.forEach(id => {
    index.byId[id].verses.forEach(v => {
      if (seen.has(v.key) || options.length >= max) return;
      seen.add(v.key);
      const [, other] = markDifferences([{ key, text: textOf(key) }, { key: v.key, text: textOf(v.key) }]);
      const words = other.words;
      // Mot propre qui suit le plus long passage commun : là où l'on bifurque.
      let at = Math.max(0, words.findIndex(w => w.diff));
      let run = 0;
      let bestRun = -1;
      words.forEach((w, i) => {
        if (!w.diff) { run += 1; return; }
        if (run > bestRun) { bestRun = run; at = i; }
        run = 0;
      });
      const from = Math.max(0, at - 2);
      const snippet = words.slice(from, at + 3).map(w => w.t).join(' ');
      options.push({
        key: v.key,
        ref: refOf(v.key),
        text: `${from > 0 ? '… ' : ''}${snippet}${at + 3 < words.length ? ' …' : ''}`,
        groupId: id,
      });
    });
  });
  return { options, groupIds };
};
