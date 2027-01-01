// آية اليوم et عمل اليوم : choisies dans نطاق حفظي (ou, s'il n'est pas défini, dans les أحزاب
// des آيات de أخطاؤك), puis gardées toute la journée.
import { useEffect, useMemo } from 'react';
import useTadabbur from './useTadabbur';
import useScope from './useScope';
import useProgress from './useProgress';
import useToday from './useToday';
import { splitMistakes } from '../utils/progressStats';
import { NOTIFIED_DAYS, otherAction, pickDayVerse, planActions } from '../utils/tadabbur';
import { changeAction, isDayDone, setDayVerse, updatePlan } from '../services/tadabburStore';

// enabled : faux pour ne pas charger les textes (ex. إشعار éteint).
const useTadabburDay = (enabled = true) => {
  const tad = useTadabbur(enabled);
  const { hizbs, loading: scopeLoading } = useScope();
  const { progress } = useProgress();
  const today = useToday();
  const { data, texts, hizbOf } = tad;
  const ready = enabled && !tad.loading && !scopeLoading && !!progress;

  const source = useMemo(() => {
    if (!ready) return null;
    const { due, active } = splitMistakes(progress.mistakes, today);
    const allowed = new Set(hizbs.length ? hizbs : active.map(m => hizbOf(m.key)));
    const inScope = (rk) => !!rk && allowed.has(hizbOf(rk));
    return {
      empty: allowed.size === 0,
      due: due.map(m => texts.toHafs(m.key)).filter(Boolean),
      verses: allowed.size ? [...texts.questionKeys()].filter(inScope).map(texts.toHafs) : [],
      pool: allowed.size ? texts.dailyActions().filter(a => inScope(a.rk)).map(a => a.id) : [],
    };
  }, [ready, texts, hizbs, progress, today]);

  // آية اليوم
  useEffect(() => {
    if (!source || source.empty || data.day?.date === today) return;
    const hk = pickDayVerse({ today, due: source.due, scope: source.verses, shown: data.shown });
    if (hk) setDayVerse(today, hk);
  }, [source, data, today]);

  // عمل اليوم et les jours suivants
  useEffect(() => {
    if (!source || source.empty) return;
    updatePlan(d => planActions({
      today, days: NOTIFIED_DAYS, pool: source.pool, plan: d.plan,
      keepToday: d.chosen === today || !!d.acts[d.plan[today]]?.[today],
    }));
  }, [source, today]);

  const verseKey = source && data.day?.date === today ? texts.toRiwaya(data.day.hk) : null;
  const actionId = source ? data.plan[today] : null;
  const action = actionId ? texts.actionById(actionId) : null;

  return {
    ...tad,
    today,
    ready: !!source,
    empty: !!source?.empty,
    verse: verseKey ? { rk: verseKey, hk: data.day.hk, done: isDayDone(data, today) } : null,
    action: action ? { ...action, rk: texts.toRiwaya(action.hk), done: !!data.acts[action.id]?.[today] } : null,
    change: () => changeAction((d, skipped) => otherAction({ pool: source.pool, plan: d.plan, today, skipped })),
  };
};

export default useTadabburDay;
