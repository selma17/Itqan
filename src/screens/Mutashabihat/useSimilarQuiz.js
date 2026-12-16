import { useMemo, useRef, useState } from 'react';
import useMutashabihat from '../../hooks/useMutashabihat';
import useScope from '../../hooks/useScope';
import { buildQuestion, shuffleWithSeed, tailOf } from '../../utils/mutashabihat';
import { recordGroupResult } from '../../services/similarStore';
import { toDayKey } from '../../utils/dates';
import { recordError } from '../../utils/errorReporting';

// Questions par groupe : au plus 2, en priorité les آيات déjà confondues, puis celles du نطاق.
const MAX_PER_GROUP = 2;
const NO_IDS = [];

// Séance « ما التتمة؟ » sur une liste de groupes (révision du jour, نطاق, ou un seul groupe).
// Un groupe compte comme réussi si toutes ses questions le sont ; le résultat est
// enregistré dès la dernière question du groupe (quitter en cours garde les groupes finis).
const useSimilarQuiz = (route) => {
  const { ids = NO_IDS, mode = 'group' } = route.params || {};
  const sim = useMutashabihat();
  const scope = useScope();
  const today = toDayKey();

  const questions = useMemo(() => {
    if (sim.loading || scope.loading) return null;
    const out = [];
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
          choices: shuffleWithSeed(q.choices, `${today}|${q.key}`),
        });
      });
    });
    return out;
  }, [sim.loading, scope.loading, ids]);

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
    if (lastOfGroup) {
      try {
        recordGroupResult(sim.riwaya, question.groupId, { correct: !g.wrong, ...(g.wrong || {}) });
      } catch (e) {
        recordError(e, { source: 'recordGroupResult' });
      }
    }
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
