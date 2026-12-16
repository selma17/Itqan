import { inScope } from '../../utils/mutashabihat';
import { placeRange, linksSurahs, inRange } from '../Mutashabihat/helpers';

// Choix du test des متشابهات : { kind: 'scope' | 'part' | 'surahs', place, surahs }.
// Renvoie les groupes disponibles et la règle des آيات qui peuvent être posées.
export const testGroups = (sim, scopeSet, { kind, place, surahs = [] }) => {
  if (!sim.index) return { groups: [], allowed: () => false };
  let match = () => false;
  let allowed = () => false;
  if (kind === 'scope') {
    match = (g) => inScope(g, scopeSet, sim.hizbOf);
    allowed = (v) => scopeSet.has(sim.hizbOf(v.key));
  } else if (kind === 'part') {
    const range = placeRange(place);
    if (range) {
      match = (g) => inRange(g, range, sim.hizbOf);
      allowed = (v) => { const h = sim.hizbOf(v.key); return h >= range[0] && h <= range[1]; };
    }
  } else if (kind === 'surahs' && surahs.length >= 2) {
    match = (g) => linksSurahs(g, surahs);
    allowed = (v) => surahs.includes(v.s);
  }
  return { groups: sim.index.groups.filter(g => match(g) && sim.quizzable(g)), allowed };
};
