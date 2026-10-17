import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';
import { ScoreRing } from '../results/ScoreSummary';

const EMPTY = '—';

const StatLine = ({ label, value }) => (
  <View style={styles.line}>
    <Text style={styles.lineLabel}>{label}</Text>
    <Text style={styles.lineValue}>{value}</Text>
  </View>
);

const SurahBox = ({ label, surah, color }) => (
  <View style={styles.box}>
    <Text style={styles.boxLabel}>{label}</Text>
    <View style={styles.boxValueRow}>
      <Text style={styles.boxName} numberOfLines={1}>{surah ? surah.name : EMPTY}</Text>
      {surah ? <Text style={[styles.boxPercent, { color }]}>{surah.percentage}%</Text> : null}
    </View>
  </View>
);

// Carte « إحصائياتي » : moyenne, compteurs, meilleure sourate et sourate à revoir.
// statistics : voir useStatistics.
const StatsCard = ({ statistics, onViewAll }) => {
  const { average, tests, streak, strongest, weakest } = statistics;

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.lines}>
          <StatLine label="الاختبارات" value={tests} />
          <StatLine label="أيام متتالية" value={streak} />
        </View>
        <ScoreRing percentage={average ?? 0} caption="المتوسط" size={wp(86)} />
      </View>

      <View style={styles.boxes}>
        <SurahBox label="أقوى سورة" surah={strongest} color={colors.primary} />
        <SurahBox label="تحتاج مراجعة" surah={weakest} color={colors.error} />
      </View>

      <TouchableOpacity style={styles.button} onPress={onViewAll} activeOpacity={0.85}>
        <Text style={styles.buttonText}>عرض كل الإحصائيات</Text>
        <Icon name="arrow-left" size={wp(16)} color={colors.goldButton} />
      </TouchableOpacity>
    </View>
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
  top: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(12) },
  lines: { flex: 1, gap: wp(8) },
  line: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bgLight,
    borderRadius: wp(10),
    paddingVertical: wp(6),
    paddingHorizontal: wp(12),
  },
  lineLabel: { fontFamily: fonts.ui, fontSize: fp(11), lineHeight: fp(19), color: colors.textSecondary },
  lineValue: { fontFamily: fonts.uiBold, fontSize: fp(13), lineHeight: fp(22), color: colors.textPrimary },

  boxes: { flexDirection: 'row-reverse', gap: wp(8) },
  box: {
    flex: 1,
    backgroundColor: colors.bgLight,
    borderRadius: wp(12),
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingVertical: wp(6),
    paddingHorizontal: wp(10),
    alignItems: 'flex-end',
  },
  boxLabel: { alignSelf: 'stretch', textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(9), lineHeight: fp(15), color: colors.textSecondary },
  boxValueRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(6) },
  boxName: { alignSelf: 'stretch', textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(12), lineHeight: fp(20), color: colors.textPrimary },
  boxPercent: { fontFamily: fonts.uiBold, fontSize: fp(11), lineHeight: fp(19) },

  button: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(8),
    backgroundColor: colors.primary,
    borderRadius: wp(14),
    paddingVertical: wp(11),
  },
  buttonText: { fontFamily: fonts.uiBold, fontSize: fp(13), lineHeight: fp(22), color: colors.textLight },
});

export default StatsCard;
