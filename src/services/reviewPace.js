// وتيرة المراجعة : lue une fois au démarrage, avant toute lecture de أخطاؤك
// ou de متشابهاتي, puis appliquée à l'échelle de révision.
import { getItem, setItem, STORAGE_KEYS } from './storage';
import { DEFAULT_PACE, REVIEW_PACES, setReviewPace } from '../utils/spacedRepetition';

let current = DEFAULT_PACE;
let loading = null;

export const loadReviewPace = () => {
  if (!loading) {
    loading = getItem(STORAGE_KEYS.REVIEW_PACE)
      .then((v) => { if (REVIEW_PACES[v]) current = v; })
      .catch(() => {})
      .then(() => { setReviewPace(current); return current; });
  }
  return loading;
};

export const getReviewPace = () => current;

export const saveReviewPace = (id) => {
  if (!REVIEW_PACES[id]) return;
  current = id;
  setReviewPace(id);
  setItem(STORAGE_KEYS.REVIEW_PACE, id).catch(() => {});
};
