import { useMemo, useRef, useState } from 'react';
import useMutashabihat from '../../hooks/useMutashabihat';
import useScope from '../../hooks/useScope';
import { buildQuestion, shuffleWithSeed, tailOf, inScope } from '../../utils/mutashabihat';
import { pickScopeGroups } from './helpers';
import { recordGroupResult } from '../../services/similarStore';
import { toDayKey } from '../../utils/dates';
import { recordError } from '../../utils/errorReporting';

// Questions par groupe : au plus 2, en priorité les آيات déjà confondues, puis celles du نطاق.
const MAX_PER_GROUP = 2;
const NO_IDS = [];

// Écarte les questions d'un même groupe : sinon, après la première, la seconde se
// devine par élimination. Tour à tour : la 1re question de chaque groupe, puis la 2e…
// (avec un seul groupe, l'ordre ne change rien).
const spreadGroups = (qs) => {
  const byGroup = new Map();
  qs.forEach(q => {
    if (!byGroup.has(q.groupId)) byGroup.set(q.groupId, []);
    byGroup.get(q.groupId).push(q);
  });
  const lists = [...byGroup.values()];
  const out = [];
  for (let round = 0; out.length < qs.length; round++) {
    lists.forEach(l => { if (l[round]) out.push(l[round]); });
  }
  return out;
};

// Séance « ما التتمة؟ » sur une liste de groupes (révision du jour, نطاق, ou un seul groupe).
// Un groupe compte comme réussi si toutes ses questions le sont ; le résultat est
// enregistré dès la dernière question du groupe (quitter en cours garde les groupes finis).
const useSimilarQuiz = (route) => {
  const { ids: givenIds = NO_IDS, mode = 'group', auto = false } = route.params || {};
  const sim = useMutashabihat();
  const scope = useScope();
  const today = toDayKey();
  // Ordre des choix tiré à chaque séance (et non plus fixe pour la journée).
  const sessionSeed = useRef(String(Date.now())).current;

  const questions = useMemo(() => {
    if (sim.loading || scope.loading) return null;
    const out = [];
    // Depuis l'écran des tests : 10 groupes de نطاق حفظي tirés au sort.
    const ids = auto
      ? pickScopeGroups(sim.index.groups.filter(g => inScope(g, scope.set, sim.hizbOf)), sim.data.groups, sim.quizzable)
      : givenIds;
    ids.forEach(id => {
      const group = sim.index.byId[id];
      if (!group) return;
      const vs = group.verses.map(v => ({ key: v.key, s: v.s, a: v.a, text: sim.textOf(v.key) }));
      const confused = new Set(Object.keys(sim.data.groups[id]?.pairs || {}).map(k => k.split('>')[0]));
      const rank = (v) => (confused.has(v.key) ? 0 : scope.set.has(sim.hizbOf(v.key)) ? 1 : 2);
      const ordered = [...vs].sort((x, y) => rank(x) - rank(y));
      let count = 0;
      ordered.forEach(t => {
        if (count >= MAX_PER_GROUP) return;
        const q = buildQuestion(t, vs.filter(o => o.key !== t.key));
        if (!q) return;
        count++;
        const prevText = t.a > 1 ? sim.textOf(`${t.s}:${t.a - 1}`) : '';
        out.push({
          ...q,
          groupId: id,
          s: t.s,
          a: t.a,
          prev: q.mode === 'next' && prevText ? tailOf(prevText, 8) : null,
          choices: shuffleWithSeed(q.choices, `${sessionSeed}|${q.key}`),
        });
      });
    });
    return spreadGroups(out);
  }, [sim.loading, scope.loading, givenIds]);

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const groupState = useRef({}); // groupId → { wrong: { from, to } | null, answered }

  const question = questions?.[index] ?? null;
  const done = !!questions && index >= questions.length;

  const pick = (choice) => {
    if (!question || picked) return;
    setPicked(choice.key);
    if (choice.correct) setScore(s => s + 1);
    const g = groupState.current[question.groupId] || { wrong: null, answered: 0 };
    g.answered += 1;
    if (!choice.correct && !g.wrong) g.wrong = { from: question.key, to: choice.key };
    groupState.current[question.groupId] = g;
    const lastOfGroup = !questions.slice(index + 1).some(q => q.groupId === question.groupId);
    if (lastOfGroup) save(question.groupId);
  };

  const save = (groupId) => {
    const g = groupState.current[groupId];
    if (!g || g.saved) return;
    g.saved = true;
    try {
      recordGroupResult(sim.riwaya, groupId, { correct: !g.wrong, ...(g.wrong || {}) });
    } catch (e) {
      recordError(e, { source: 'recordGroupResult' });
    }
  };

  // En quittant : un groupe déjà raté est enregistré (l'erreur est acquise),
  // un groupe commencé sans erreur ne l'est pas (il lui manquait des questions).
  const quit = () => {
    Object.entries(groupState.current).forEach(([id, g]) => { if (g.wrong) save(id); });
  };

  const next = () => {
    setPicked(null);
    setIndex(i => i + 1);
  };

  const groupsTotal = new Set((questions || []).map(q => q.groupId)).size;
  const groupsWrong = Object.values(groupState.current).filter(g => g.wrong).length;

  return {
    sim,
    mode,
    ready: !!questions,
    empty: !!questions && questions.length === 0,
    question,
    picked,
    pick,
    next,
    quit,
    started: index > 0 || !!picked,
    done,
    score,
    total: questions?.length ?? 0,
    position: index + 1,
    groupsTotal,
    groupsWrong,
    note: question ? sim.data?.notes[question.groupId] || '' : '',
  };
};

export default useSimilarQuiz;
