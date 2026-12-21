// Types de متشابهات (champ "k" des données, voir scripts/mutashabihat/generate.py).
// Libellés sans damma ni kasra (Readex Pro les rend mal).
export const KINDS = {
  s: { label: 'بداية مشتركة', short: 'بداية مشتركة', hint: 'تبدأ بالكلمات نفسها ثم تتفرّع: احفظ أين تفترق', fg: '#1D4F8C', bg: '#DFEAF8' },
  e: { label: 'خاتمة مختلفة', short: 'خاتمة مختلفة', hint: 'متطابقة تقريباً وتختلف في خاتمتها', fg: '#8A3D0E', bg: '#FCE6D4' },
  f: { label: 'خاتمة مشتركة', short: 'خاتمة مشتركة', hint: 'تختلف في بدايتها وتنتهي بالكلمات نفسها', fg: '#1E5E47', bg: '#DCEFE5' },
  m: { label: 'اختلاف في الوسط', short: 'في الوسط', hint: 'متقاربة جداً: كلمة أو حرف يختلف، أو تقديم وتأخير', fg: '#5E3592', bg: '#ECE3F7' },
  r: { label: 'آيات مكررة', short: 'مكررة', hint: 'تتكرر بلفظها: احفظ عددها ومواضعها', fg: '#5B665D', bg: '#ECEAE2' },
};

export const kindOf = (k) => KINDS[k] || KINDS.m;

// Nature de la différence (diffKind) pour le type « في الوسط ».
export const DIFF_LABELS = {
  swap: 'إبدال',
  extra: 'زيادة ونقص',
  order: 'تقديم وتأخير',
};

// Consigne d'une question selon le type du groupe et le sens de la question
// ('next' : la suite, 'start' : le début). test : consigne du test (récitation de mémoire).
export const questionPrompt = (kind, mode, test = false) => {
  if (mode !== 'next') return test ? 'كيف تبدأ هذه الآية؟' : 'كيف تبدأ الآية في هذه السورة؟';
  if (kind === 'e') return test ? 'كيف تنتهي هذه الآية؟ أكملها من حفظك' : 'بماذا تنتهي الآية في هذه السورة؟';
  if (kind === 'm') return test ? 'ما الكلمة التالية؟ أكمل من حفظك' : 'ما الكلمة التالية في هذه السورة؟';
  return test ? 'أكمل الآية من حفظك' : 'ما التتمة في هذه السورة؟';
};
