// Cartes du menu des tests : route cible, icône et textes.
// `short` est le libellé affiché sur le bouton « متابعة » une fois la carte choisie.
export const TEST_CARDS = [
  {
    route: 'SurahSelection',
    icon: 'book-open',
    title: 'في سورة معينة',
    short: 'مواضع في سورة معينة',
    description: 'اختر سورة واختبر آياتها',
  },
  {
    route: 'PageSelection',
    icon: 'file-text',
    title: 'في صفحات معينة',
    short: 'مواضع في صفحات معينة',
    description: 'حدد نطاق الصفحات',
  },
  {
    route: 'HizbSelection',
    icon: 'layers',
    title: 'في حزب معين',
    short: 'مواضع في حزب معين',
    description: 'اختر حزباً واختبر حفظك',
  },
  {
    route: 'GeneralPartsSelection',
    icon: 'pie-chart',
    title: 'شاملة من القرآن',
    short: 'مواضع شاملة من القرآن',
    description: 'أنصاف وأرباع القرآن',
  },
];

// Test des المتشابهات de نطاق حفظي : pas de réglage, 10 groupes tirés au sort.
export const SIMILAR_CARD = {
  route: 'SimilarQuiz',
  icon: 'split',
  title: 'متشابهات حفظي',
  short: 'اختبار متشابهات حفظي',
  description: 'ميّز بين الآيات المتشابهة في الأحزاب التي تحفظها',
};

export const CUSTOM_CARD = {
  route: 'CustomTestSetup',
  icon: 'sliders',
  title: 'أنشئ اختبارك الخاص',
  short: 'اختبار مخصص',
  description: 'خصّص اختبارك وابدأ التحدّي بطريقتك',
};
