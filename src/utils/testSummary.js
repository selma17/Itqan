// Phrases qui résument un test (« مواضع في سورة البقرة », « 5 أسئلة · عشوائي »),
// à partir des paramètres de route du test standard ou personnalisé.
export const testScopeText = (params, quranData) => {
  const {
    testType, surahNumber, pageFrom, pageTo, hizbNumber, partLabel,
    sourceType, selectedSurahs, pageRanges, selectedHizbs,
  } = params || {};
  const surahName = (n) => quranData?.getSurahName?.(n) || n;

  if (sourceType === 'surahs') {
    if (selectedSurahs?.length === 1) return `مواضع في سورة ${surahName(selectedSurahs[0])}`;
    if (selectedSurahs?.length > 1) return `مواضع في ${selectedSurahs.length} سور`;
    return 'مواضع من القرآن';
  }
  if (sourceType === 'pages') {
    const total = pageRanges?.reduce((sum, r) => sum + (parseInt(r.to, 10) - parseInt(r.from, 10) + 1), 0) || 0;
    return `مواضع في ${total} صفحة`;
  }
  if (sourceType === 'hizbs') {
    return selectedHizbs?.length === 1 ? `مواضع في الحزب ${selectedHizbs[0]}` : `مواضع في ${selectedHizbs?.length || 0} أحزاب`;
  }
  if (testType === 'surah') return `مواضع في سورة ${surahName(surahNumber)}`;
  if (testType === 'Hizb') return `مواضع في الحزب ${hizbNumber}`;
  if (testType === 'GeneralPart') return `مواضع في ${partLabel || 'جزء من القرآن'}`;
  return `مواضع في الصفحات ${pageFrom} - ${pageTo}`;
};

export const testFormatText = (params) => {
  const { questionCount, sourceType, mode, selectionMode } = params || {};
  const order = (sourceType ? mode : selectionMode) === 'sequential' ? 'متسلسل' : 'عشوائي';
  return `${questionCount ? `${questionCount} أسئلة` : 'عدد غير محدد'} · ${order}`;
};
