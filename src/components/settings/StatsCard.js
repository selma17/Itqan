import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';
import { ScoreRing } from '../results/ScoreSummary';
import { barColor } from '../../styles/statsColors';

const EMPTY = '—';

const Counter = ({ value, label }) => (
  <View style={styles.counter}>
    <Text style={styles.counterValue}>{value}</Text>
    <Text style={styles.counterLabel} numberOfLines={1}>{label}</Text>
  </View>
);

const Box = ({ label, name, percentage, color }) => (
  <View style={styles.box}>
    <Text style={styles.boxLabel}>{label}</Text>
    <View style={styles.boxRow}>
      <Text style={styles.boxName} numberOfLines={1}>{name ?? EMPTY}</Text>
      {percentage != null ? <Text style={[styles.boxPercent, { color }]}>{percentage}٪</Text> : null}
    </View>
  </View>
);

// Carte « إحصائياتي » des réglages : résumé de la riwaya des tests, accès à أخطاؤك
// et à l'écran complet (toute la carte est cliquable). statistics : voir useStatistics.
const StatsCard = ({ statistics: s, onViewAll, onReview }) => {
  if (!s.ready) return <View style={[styles.card, styles.placeholder]} />;

  // Toute la carte ouvre l'écran des statistiques ; les boutons intérieurs gardent leur action.
  return (
    <TouchableOpacity style={styles.card} onPress={onViewAll} activeOpacity={0.9}>
      <View style={styles.top}>
        <View style={styles.counters}>
          <Counter value={s.questions} label="موضعاً" />
          <Counter value={s.streak} label="أيام متتالية" />
          <Counter value={s.mistakes} label="قيد المراجعة" />
          <Counter value={s.mastered} label="أتقنت بعد خطأ" />
        </View>
        <ScoreRing percentage={s.percentage ?? 0} caption="الصواب" size={wp(86)} />
      </View>

      {!s.empty ? (
        <View style={styles.trend}>
          <View style={styles.trendHeader}>
            <Text style={styles.trendLabel}>آخر ١٤ يوماً</Text>
            {s.delta ? (
              <Text style={[styles.trendDelta, { color: s.delta > 0 ? colors.primary : colors.error }]}>
                {s.delta > 0 ? '▲' : '▼'} {Math.abs(s.delta)}٪ هذا الأسبوع
              </Text>
            ) : null}
          </View>
          <View style={styles.bars}>
            {s.bars.map(b => (
              <View
                key={b.day}
                style={[styles.bar, { height: `${b.percentage == null ? 8 : Math.max(b.percentage, 10)}%`, backgroundColor: barColor(b.percentage) }]}
              />
            ))}
          </View>
        </View>
      ) : (
        <Text style={styles.emptyText}>ستظهر هنا نتائجك بعد أول اختبار.</Text>
      )}

      {s.mistakes > 0 ? (
        <TouchableOpacity style={styles.review} onPress={onReview} activeOpacity={0.85}>
          <View style={styles.reviewTexts}>
            <Text style={styles.reviewLabel}>مراجعة اليوم</Text>
            <Text style={styles.reviewValue}>
              {s.due > 0 ? `${s.due} ${s.due === 1 ? 'موضع' : 'مواضع'} من أخطائك` : 'لا شيء اليوم، أحسنت'}
            </Text>
          </View>
          <View style={styles.reviewButton}>
            <Text style={styles.reviewButtonText}>{s.due > 0 ? 'راجع' : 'أخطاؤك'}</Text>
          </View>
        </TouchableOpacity>
      ) : null}

      <View style={styles.boxes}>
        <Box
          label="أفضل حزب"
          name={s.strongest ? `الحزب ${s.strongest.number}` : null}
          percentage={s.strongest?.percentage}
          color={colors.primary}
        />
        <Box label="تحتاج عناية" name={s.weakest?.name} percentage={s.weakest?.percentage} color={colors.error} />
      </View>

      <TouchableOpacity style={styles.button} onPress={onViewAll} activeOpacity={0.85}>
        <Text style={styles.buttonText}>عرض كل الإحصائيات</Text>
        <Icon name="arrow-left" size={wp(16)} color={colors.primary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgWhite,
    borderRadius: wp(18),
    borderWidth: 1,
    borderColor: colors.borderLight,
    padding: wp(12),
    gap: wp(10),
  },
  placeholder: { height: wp(200) },
  top: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(12) },
  counters: { flex: 1, flexDirection: 'row-reverse', flexWrap: 'wrap', gap: wp(6) },
  counter: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: colors.bgLight,
    borderRadius: wp(10),
    paddingVertical: wp(4),
    paddingHorizontal: wp(10),
  },
  counterValue: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(16), lineHeight: fp(24), color: colors.textPrimary },
  counterLabel: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(10), lineHeight: fp(16), color: colors.textSecondary },

  trend: { gap: wp(4) },
  trendHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between' },
  trendLabel: { fontFamily: fonts.ui, fontSize: fp(11), color: colors.textSecondary },
  trendDelta: { fontFamily: fonts.uiMedium, fontSize: fp(11) },
  bars: { height: wp(40), flexDirection: 'row-reverse', alignItems: 'flex-end', gap: wp(3) },
  bar: { flex: 1, borderTopLeftRadius: wp(3), borderTopRightRadius: wp(3) },
  emptyText: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(12), color: colors.textSecondary },

  review: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(10),
    backgroundColor: colors.primary,
    borderRadius: wp(14),
    paddingVertical: wp(10),
    paddingHorizontal: wp(12),
  },
  reviewTexts: { flex: 1 },
  reviewLabel: { textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(11), color: colors.goldButton },
  reviewValue: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textLight },
  reviewButton: { backgroundColor: colors.goldButton, borderRadius: wp(10), paddingVertical: wp(8), paddingHorizontal: wp(14) },
  reviewButtonText: { fontFamily: fonts.uiBold, fontSize: fp(13), color: colors.textPrimary },

  boxes: { flexDirection: 'row-reverse', gap: wp(8) },
  box: {
    flex: 1,
    backgroundColor: colors.bgLight,
    borderRadius: wp(12),
    paddingVertical: wp(6),
    paddingHorizontal: wp(10),
  },
  boxLabel: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(10), lineHeight: fp(16), color: colors.textSecondary },
  boxRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(6) },
  boxName: { flexShrink: 1, textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(13), lineHeight: fp(22), color: colors.textPrimary },
  boxPercent: { fontFamily: fonts.uiBold, fontSize: fp(12) },

  button: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(8),
    minHeight: wp(46),
    borderRadius: wp(14),
    borderWidth: 1,
    borderColor: '#E3D193',
    backgroundColor: colors.bgWhite,
  },
  buttonText: { fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textPrimary },
});

export default StatsCard;
