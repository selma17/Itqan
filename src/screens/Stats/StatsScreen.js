import React, { useMemo, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, StyleSheet } from 'react-native';
import { Text } from '../../components/shared/AppText';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import FormHeader from '../../components/shared/FormHeader';
import SegmentedControl from '../../components/shared/SegmentedControl';
import LoadingView from '../../components/LoadingView';
import { useQuran } from '../../context/QuranContext';
import { RIWAYAT } from '../../data/riwayat';
import { FAULT_TYPES } from '../../constants/faultTypes';
import useProgress from '../../hooks/useProgress';
import { barColor, LEVEL_COLORS } from '../../styles/statsColors';
import { showMessage } from '../../utils/notify';
import {
  computeBestStreak, computeStreak, dailyBars, dueCount, faultBreakdown,
  hizbMap, periodSummary, weakestSurahs,
} from '../../utils/progressStats';
import WideBackdrop from '../../components/shared/WideBackdrop';

const PERIOD_OPTIONS = [
  { value: 'week', label: 'أسبوع' },
  { value: 'month', label: 'شهر' },
  { value: 'all', label: 'الكل' },
];
const BAR_DAYS = { week: 7, month: 30, all: 90 };

const Card = ({ title, note, children }) => (
  <View style={styles.card}>
    {title ? (
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{title}</Text>
        {note ? <Text style={styles.cardNote}>{note}</Text> : null}
      </View>
    ) : null}
    {children}
  </View>
);

const Kpi = ({ label, value, sub, subColor }) => (
  <View style={styles.kpi}>
    <Text style={styles.kpiLabel}>{label}</Text>
    <Text style={styles.kpiValue}>{value}</Text>
    {sub ? <Text style={[styles.kpiSub, subColor && { color: subColor }]} numberOfLines={2}>{sub}</Text> : null}
  </View>
);

const StatsScreen = ({ navigation }) => {
  const { quranData, rawData } = useQuran();
  const { riwaya, progress } = useProgress();
  const [period, setPeriod] = useState('month');

  const hizbTotal = useMemo(
    () => (rawData ? rawData.reduce((m, v) => Math.max(m, v.hizb || 0), 0) : 60) || 60,
    [rawData]
  );

  const data = useMemo(() => {
    if (!progress) return null;
    return {
      summary: periodSummary(progress.days, period),
      streak: computeStreak(progress.days),
      best: computeBestStreak(progress.days),
      bars: dailyBars(progress.days, BAR_DAYS[period]),
      hizbs: hizbMap(progress.hizbs, hizbTotal),
      faults: faultBreakdown(progress.faults, FAULT_TYPES),
      weak: weakestSurahs(progress.surahs),
      due: dueCount(progress.mistakes),
      answered: Object.values(progress.days).reduce((s, [q]) => s + q, 0),
    };
  }, [progress, period, hizbTotal]);

  if (!data) return <LoadingView message="جارٍ التحميل..." />;

  const { summary } = data;
  const tested = data.hizbs.filter(h => h.questions > 0).length;
  const typedFaults = data.faults.reduce((s, f) => s + f.count, 0);
  const periodText = { week: 'آخر ٧ أيام', month: 'آخر ٣٠ يوماً', all: 'منذ البداية' }[period];
  const delta = summary.delta;

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <WideBackdrop />
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader
          title="إحصائياتي"
          subtitle={`رواية ${RIWAYAT[riwaya]?.nameAr ?? ''}`}
          onBack={() => navigation.goBack()}
        />

        {data.answered === 0 ? (
          <View style={styles.empty}>
            <Icon name="bar-chart" size={wp(32)} color={colors.primary} />
            <Text style={styles.emptyText}>
              لا توجد إحصائيات بعد. أجب عن أسئلة اختبار واحد على الأقل لتظهر نسبتك وخريطة أحزابك هنا.
            </Text>
            <TouchableOpacity style={styles.emptyButton} onPress={() => navigation.popTo('Tests')} activeOpacity={0.85}>
              <Text style={styles.emptyButtonText}>ابدأ اختباراً</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <SegmentedControl options={PERIOD_OPTIONS} value={period} onChange={setPeriod} />

            <View style={styles.kpis}>
              <Kpi
                label="نسبة الصواب"
                value={summary.percentage != null ? `${summary.percentage}٪` : '—'}
                sub={delta != null && delta !== 0 ? `${delta > 0 ? '▲' : '▼'} ${Math.abs(delta)} عن الفترة السابقة` : periodText}
                subColor={delta > 0 ? colors.primary : delta < 0 ? colors.error : undefined}
              />
              <Kpi
                label="مواضع"
                value={summary.questions}
                sub={period === 'all' ? `في ${progress.tests} اختباراً` : periodText}
              />
              <Kpi label="أيام متتالية" value={data.streak} sub={`أطولها ${data.best}`} subColor={colors.slogan} />
            </View>

            <Card title="نسبة الصواب يومياً" note={`آخر ${BAR_DAYS[period]} يوماً`}>
              <View style={styles.chart}>
                {data.bars.map(b => (
                  <View
                    key={b.day}
                    style={[styles.bar, { height: `${b.percentage == null ? 4 : Math.max(b.percentage, 6)}%`, backgroundColor: barColor(b.percentage) }]}
                  />
                ))}
              </View>
              <View style={styles.chartAxis}>
                <Text style={styles.axisText}>قبل {BAR_DAYS[period] - 1} يوماً</Text>
                <Text style={styles.axisText}>اليوم</Text>
              </View>
            </Card>

            <Card title="خريطة الأحزاب" note={`${tested} من ${hizbTotal} مختبرة · منذ البداية`}>
              <View style={styles.grid}>
                {data.hizbs.map(h => {
                  const c = LEVEL_COLORS[h.level];
                  return (
                    <TouchableOpacity
                      key={h.hizb}
                      style={[styles.cell, { backgroundColor: c.bg }]}
                      activeOpacity={0.7}
                      onPress={() => showMessage(h.questions
                        ? `الحزب ${h.hizb}: ${h.percentage}٪ في ${h.questions} موضعاً`
                        : `الحزب ${h.hizb}: لم يختبر بعد`)}
                    >
                      <Text style={[styles.cellText, { color: c.fg }]}>{h.hizb}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <View style={styles.legend}>
                {Object.values(LEVEL_COLORS).map(c => (
                  <View key={c.label} style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: c.bg }]} />
                    <Text style={styles.legendText}>{c.label}</Text>
                  </View>
                ))}
              </View>
            </Card>

            <Card title="أنواع أخطائك" note={typedFaults ? `${typedFaults} خطأ مصنّف` : null}>
              {typedFaults === 0 ? (
                <Text style={styles.muted}>لم تصنّف أي خطأ بعد. اختر نوع الخطأ عند الضغط على « أخطأت ».</Text>
              ) : (
                data.faults.filter(f => f.count > 0).map(f => (
                  <View key={f.id} style={styles.faultRow}>
                    <Text style={styles.faultLabel}>{f.label}</Text>
                    <View style={styles.faultTrack}>
                      <View style={[styles.faultFill, { width: `${f.percentage}%` }]} />
                    </View>
                    <Text style={styles.faultValue}>{f.percentage}٪</Text>
                  </View>
                ))
              )}
            </Card>

            <Card title="سور تحتاج عناية" note="٥ مواضع على الأقل">
              {data.weak.length === 0 ? (
                <Text style={styles.muted}>لا توجد سورة تحت ٧٠٪ حالياً.</Text>
              ) : (
                data.weak.map(s => (
                  <View key={s.number} style={styles.weakRow}>
                    <Text style={styles.weakName}>{quranData?.getSurahName(s.number)}</Text>
                    <Text style={styles.weakMeta}>{s.questions} موضعاً</Text>
                    <Text style={styles.weakPct}>{s.percentage}٪</Text>
                  </View>
                ))
              )}
            </Card>

            <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('Mistakes')} activeOpacity={0.85}>
              <View style={styles.linkTexts}>
                <Text style={styles.linkLabel}>أخطاؤك</Text>
                <Text style={styles.linkValue}>
                  {data.due > 0 ? `${data.due} للمراجعة اليوم` : 'لا مراجعة اليوم'}
                </Text>
              </View>
              <Icon name="chevron-left" size={wp(18)} color={colors.goldButton} />
            </TouchableOpacity>
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  content: { padding: wp(16), paddingBottom: wp(32), gap: wp(12) },

  kpis: { flexDirection: 'row-reverse', gap: wp(8) },
  kpi: {
    flex: 1,
    backgroundColor: colors.bgWhite,
    borderRadius: wp(16),
    borderWidth: 1,
    borderColor: colors.borderLight,
    padding: wp(10),
  },
  kpiLabel: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(12), color: colors.textSecondary },
  kpiValue: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(22), color: colors.textPrimary },
  kpiSub: { textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(10), color: colors.textSecondary },

  card: {
    backgroundColor: colors.bgWhite,
    borderRadius: wp(18),
    borderWidth: 1,
    borderColor: colors.borderLight,
    padding: wp(12),
    gap: wp(8),
  },
  cardHeader: { flexDirection: 'row-reverse', alignItems: 'baseline', justifyContent: 'space-between', gap: wp(8) },
  cardTitle: { fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textPrimary },
  cardNote: { flexShrink: 1, fontFamily: fonts.ui, fontSize: fp(11), color: colors.textSecondary },
  muted: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(13), lineHeight: fp(22), color: colors.textSecondary },

  // Lecture de droite à gauche : le jour le plus ancien à droite, aujourd'hui à gauche.
  chart: {
    height: wp(110),
    flexDirection: 'row-reverse',
    alignItems: 'flex-end',
    gap: wp(2),
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  bar: { flex: 1, borderTopLeftRadius: wp(3), borderTopRightRadius: wp(3) },
  chartAxis: { flexDirection: 'row-reverse', justifyContent: 'space-between' },
  axisText: { fontFamily: fonts.ui, fontSize: fp(10), color: colors.textSecondary },

  grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: wp(4) },
  cell: {
    width: '8.6%',
    aspectRatio: 1,
    borderRadius: wp(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: { fontFamily: fonts.uiMedium, fontSize: fp(11) },
  legend: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: wp(10) },
  legendItem: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(4) },
  legendDot: { width: wp(10), height: wp(10), borderRadius: wp(3) },
  legendText: { fontFamily: fonts.ui, fontSize: fp(11), color: colors.textSecondary },

  faultRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  faultLabel: { width: wp(92), textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.textPrimary },
  faultTrack: { flex: 1, height: wp(12), borderRadius: wp(6), backgroundColor: colors.bgLight, overflow: 'hidden', flexDirection: 'row-reverse' },
  faultFill: { height: '100%', borderRadius: wp(6), backgroundColor: colors.secondary },
  faultValue: { width: wp(40), textAlign: 'left', fontFamily: fonts.uiBold, fontSize: fp(13), color: colors.textPrimary },

  weakRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(8),
    backgroundColor: colors.bgLight,
    borderRadius: wp(12),
    paddingVertical: wp(7),
    paddingHorizontal: wp(10),
  },
  weakName: { flex: 1, textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(14), color: colors.textPrimary },
  weakMeta: { fontFamily: fonts.ui, fontSize: fp(12), color: colors.textSecondary },
  weakPct: { fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.error },

  link: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(10),
    backgroundColor: colors.primary,
    borderRadius: wp(16),
    paddingVertical: wp(12),
    paddingHorizontal: wp(14),
  },
  linkTexts: { flex: 1 },
  linkLabel: { textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.goldButton },
  linkValue: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(16), color: colors.textLight },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: wp(12), padding: wp(24) },
  emptyText: { textAlign: 'center', fontFamily: fonts.uiMedium, fontSize: fp(14), lineHeight: fp(24), color: colors.textSecondary },
  emptyButton: {
    minHeight: wp(48),
    paddingHorizontal: wp(24),
    borderRadius: wp(14),
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyButtonText: { fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textLight },
});

export default StatsScreen;
