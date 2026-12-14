import colors from './homeColors';

// Couleurs des statistiques : niveau de maîtrise (carte des أحزاب) et barres quotidiennes.
export const LEVEL_COLORS = {
  mastered: { bg: colors.primary, fg: colors.textLight, label: 'متقن ٩٠٪+' },
  good: { bg: '#8DB89A', fg: colors.textPrimary, label: 'جيد' },
  review: { bg: colors.goldButton, fg: colors.textPrimary, label: 'يحتاج مراجعة' },
  weak: { bg: '#D9776E', fg: colors.textLight, label: 'ضعيف' },
  none: { bg: '#EFE8D2', fg: colors.slogan, label: 'لم يُختبر' },
};

// Barre d'un jour selon son taux de réussite (null : aucun test ce jour-là).
export const barColor = (p) => (p == null ? '#EFE8D2' : p >= 85 ? colors.primary : p >= 75 ? '#8DB89A' : colors.goldButton);
