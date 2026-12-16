import { PARTS, CATEGORY_LABELS } from '../GeneralPartsSelection/partsConfig';
import { diffDays } from '../../utils/dates';
import { isGroupDue } from '../../services/similarStore';
import { inScope } from '../../utils/mutashabihat';

// « البقرة 48 · الأعراف 141 · إبراهيم 8 »
export const groupRefs = (group, surahName) =>
  group.verses.map(v => `${surahName(v.s)} ${v.a}`).join(' · ');

// Échéance lisible d'un groupe suivi.
export const dueLabel = (entry, today) => {
  if (!entry) return null;
  if (entry.mastered) return { text: 'أتقنتها', late: false };
  const d = diffDays(today, entry.due);
  if (d === 0) return { text: 'اليوم', late: true };
  if (d < 0) return { text: d === -1 ? 'متأخرة يوماً' : `متأخرة ${-d} أيام`, late: true };
  if (d === 1) return { text: 'غداً', late: false };
  return { text: `بعد ${d} أيام`, late: false };
};

// Pastille d'un groupe : confusions, ajout manuel, ou rien.
export const groupStatus = (entry) => {
  if (!entry) return null;
  if (entry.wrongCount > 0) {
    return { label: entry.wrongCount === 1 ? 'خلطت فيها مرة' : `خلطت فيها ${entry.wrongCount} مرات`, tone: 'red' };
  }
  if (entry.starred) return { label: 'أضفتها أنت', tone: 'gold' };
  return null;
};

// Listes de l'écran : متشابهاتي (suivis), في حفظي (نطاق), الكل.
export const splitGroups = ({ index, data, scope, hizbOf, today, quizzable }) => {
  const tracked = data?.groups ?? {};
  const mine = index.groups
    .filter(g => tracked[g.id])
    .sort((a, b) => {
      const ea = tracked[a.id];
      const eb = tracked[b.id];
      if (ea.mastered !== eb.mastered) return ea.mastered ? 1 : -1;
      return (ea.due || '').localeCompare(eb.due || '');
    });
  const due = mine.filter(g => isGroupDue(tracked[g.id], today) && quizzable(g));
  const inMine = scope.size ? index.groups.filter(g => inScope(g, scope, hizbOf)) : [];
  return { mine, due, scope: inMine, all: index.groups };
};

// Groupes pour « اختبرني في حفظي » : non suivis d'abord, au hasard, au plus n.
export const pickScopeGroups = (groups, tracked, quizzable, n = 10) => {
  const usable = groups.filter(quizzable);
  const fresh = usable.filter(g => !tracked[g.id]);
  const pool = fresh.length >= n ? fresh : [...fresh, ...usable.filter(g => tracked[g.id] && !tracked[g.id].mastered)];
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n).map(g => g.id);
};

export const ALL = 'all';

// Filtre « الموضع » de l'onglet الكل : tout le Coran, une partie (ربع، نصف…) ou un حزب.
export const PLACE_OPTIONS = [
  { value: ALL, label: 'كل القرآن' },
  ...Object.keys(PARTS).flatMap(cat => PARTS[cat].map(p => ({
    value: `${cat}:${p.id}`,
    label: p.label,
    sub: `${CATEGORY_LABELS[cat]} · الأحزاب ${p.hizbFrom}–${p.hizbTo}`,
    range: [p.hizbFrom, p.hizbTo],
  }))),
  ...Array.from({ length: 60 }, (_, i) => ({ value: `h:${i + 1}`, label: `الحزب ${i + 1}`, range: [i + 1, i + 1] })),
];
export const placeRange = (value) => PLACE_OPTIONS.find(o => o.value === value)?.range ?? null;

// Groupes qui relient au moins deux des سور choisies.
export const linksSurahs = (group, surahs) =>
  new Set(group.verses.filter(v => surahs.includes(v.s)).map(v => v.s)).size >= 2;

// Groupes ayant au moins une آية dans les أحزاب [from, to].
export const inRange = (group, range, hizbOf) =>
  group.verses.some(v => { const h = hizbOf(v.key); return h >= range[0] && h <= range[1]; });
