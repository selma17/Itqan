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
    // popTo revient à l'écran déjà ouvert dans la pile au lieu d'en empiler un second.
    backToTests: () => navigation.popTo('Tests'),
    backToMain: () => navigation.popTo('Main'),
    // Relance le même test (le دعاء s'affiche en carte au début) avec les mêmes paramètres.
    restartTest: () => navigation.replace('Test', testParams),
  };
};

export default useResults;
