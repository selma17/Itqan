// Types de fautes proposés quand on appuie sur « أخطأت ».
// L'id est enregistré : ne jamais renommer un id existant (le libellé peut changer).
export const FAULT_TYPES = [
  { id: 'start', label: 'نسيت البداية', hint: 'لم أعرف كيف أبدأ' },
  { id: 'end', label: 'نهاية الآية', hint: 'لم أتمّ خاتمة الآية' },
  { id: 'similar', label: 'متشابه', hint: 'انتقلت إلى آية تشبهها' },
  { id: 'word', label: 'كلمة', hint: 'إبدال أو نقص أو زيادة' },
  { id: 'harakat', label: 'تشكيل', hint: 'حركة أو مدّ في الرواية' },
  { id: 'order', label: 'ترتيب', hint: 'قدّمت أو أخّرت آية' },
];

export const FAULT_LABELS = FAULT_TYPES.reduce((acc, t) => ({ ...acc, [t.id]: t.label }), {});
