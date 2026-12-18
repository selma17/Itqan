import { useCallback, useEffect, useState } from 'react';
import { getReviewPace, loadReviewPace, saveReviewPace } from '../services/reviewPace';

// Préférence « وتيرة المراجعة » (عادية par défaut).
const useReviewPace = () => {
  const [pace, setPace] = useState(getReviewPace());

  useEffect(() => {
    let alive = true;
    // Lire la valeur courante, pas celle du premier chargement (sinon on revoit l'ancienne après un changement).
    loadReviewPace().then(() => { if (alive) setPace(getReviewPace()); });
    return () => { alive = false; };
  }, []);

  const update = useCallback((value) => {
    setPace(value);
    saveReviewPace(value);
  }, []);

  return [pace, update];
};

export default useReviewPace;
