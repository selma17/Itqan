// Choix des questions du test des متشابهات, sans dépendance à React Native.
// Rotation : les groupes jamais posés d'abord, puis les plus anciens ; dans un groupe,
// la آية posée le moins récemment (parmi celles qui donnent une question et sont dans le choix).
import { buildQuestion, shuffleWithSeed } from '../../utils/mutashabihat';

export const TEST_SIZE = 10;

const when = (map, k) => map?.[k] ?? 0;

// groups : groupes disponibles ; seen : { groups, verses } du store ; textOf(key) ;
// allowed(verse) : la آية peut-elle être posée (dans le choix de l'utilisateur).
export const pickTest = ({ groups, seen, textOf, allowed, size = TEST_SIZE }) => {
  const seed = String(Date.now());
  // Mélange d'abord (ordre au hasard entre groupes jamais posés), puis tri stable par ancienneté.
  const ordered = shuffleWithSeed(groups, seed).sort((a, b) => when(seen?.groups, a.id) - when(seen?.groups, b.id));
  const out = [];
  for (const group of ordered) {
    if (out.length >= size) break;
    const vs = group.verses.map(v => ({ key: v.key, s: v.s, a: v.a, text: textOf(v.key) }));
    const targets = vs
      .filter(allowed)
      .sort((x, y) => when(seen?.verses, x.key) - when(seen?.verses, y.key));
    for (const t of targets) {
      const q = buildQuestion(t, vs.filter(o => o.key !== t.key));
      if (!q) continue;
      out.push({ ...q, groupId: group.id, s: t.s, a: t.a, choices: shuffleWithSeed(q.choices, `${seed}|${q.key}`) });
      break;
    }
  }
  return out;
};
