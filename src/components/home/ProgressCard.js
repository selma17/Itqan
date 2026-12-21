import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';
import { barColor } from '../../styles/statsColors';

// « تقدّمك » : résumé des statistiques (ancienne carte des réglages), ouvre إحصائياتي.
// statistics : voir useStatistics. Barres : 7 derniers jours, aujourd'hui à gauche.
const ProgressCard = ({ statistics: s, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
    <View style={styles.header}>
      <Text style={styles.title}>تقدّمك</Text>
      <Text style={styles.link}>كل الإحصائيات</Text>
    </View>
    {!s.ready ? null : s.empty ? (
      <Text style={styles.empty}>ستظهر هنا نتائجك بعد أول اختبار.</Text>
    ) : (
      <View style={styles.body}>
        <View>
          <Text style={styles.value}>{`${s.percentage ?? 0}٪`}</Text>
          <Text style={styles.valueLabel}>نسبة الصواب</Text>
        </View>
        <View>
          <Text style={styles.value}>{s.questions}</Text>
          <Text style={styles.valueLabel}>موضعاً</Text>
        </View>
        <View style={styles.bars}>
          {s.bars.slice(-7).map(b => (
            <View
              key={b.day}
              style={[styles.bar, { height: b.percentage == null ? wp(4) : Math.max(wp(6), (b.percentage / 100) * wp(44)), backgroundColor: barColor(b.percentage) }]}
            />
          ))}
        </View>
      </View>
    )}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgWhite,
    borderRadius: wp(18),
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingVertical: wp(12),
    paddingHorizontal: wp(14),
    gap: wp(8),
  },
  header: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textPrimary },
  link: { fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.primary },
  body: { flexDirection: 'row-reverse', alignItems: 'flex-end', gap: wp(14) },
  value: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(26), lineHeight: fp(34), color: colors.textPrimary },
  valueLabel: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(12), color: colors.textSecondary },
  bars: { flex: 1, height: wp(44), flexDirection: 'row-reverse', alignItems: 'flex-end', justifyContent: 'flex-end', gap: wp(4) },
  bar: { width: wp(12), borderRadius: wp(4) },
  empty: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(13), color: colors.textSecondary },
});

export default ProgressCard;
