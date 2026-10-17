const LEVELS = [
  { min: 90, title: 'ممتاز', message: 'بارك الله فيك'},
  { min: 75, title: 'جيد جداً', message: 'واصل بإذن الله'},
  { min: 60, title: 'جيد', message: 'استمر في المراجعة'},
  { min: 0, title: 'راجع حفظك', message: 'بالمثابرة ستصل للإتقان'},
];

const useResults = (navigation, route) => {
  const { score, errors, ...testParams } = route.params;

  const total = score + errors;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const level = LEVELS.find(l => percentage >= l.min);

  return {
    score,
    errors,
    total,
    percentage,
    level,
    backToTests: () => navigation.navigate('Tests'),
    backToMain: () => navigation.navigate('Main'),
    // Relance le même test via l'écran de du'a avec les mêmes paramètres.
    restartTest: () => navigation.navigate('Duaa', testParams),
  };
};

export default useResults;
