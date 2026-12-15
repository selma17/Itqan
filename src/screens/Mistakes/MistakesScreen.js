import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, SectionList, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import FormHeader from '../../components/shared/FormHeader';
import SegmentedControl from '../../components/shared/SegmentedControl';
import ChoiceModal from '../../components/test/ChoiceModal';
import ReviewLadder from '../../components/stats/ReviewLadder';
import LoadingView from '../../components/LoadingView';
import { useQuran } from '../../context/QuranContext';
import { RIWAYAT } from '../../data/riwayat';
import { FAULT_LABELS } from '../../constants/faultTypes';
import useProgress from '../../hooks/useProgress';
import { removeMistake } from '../../services/progressStore';
import { splitMistakes } from '../../utils/progressStats';
import { diffDays, toDayKey } from '../../utils/dates';

const TABS = [
  { value: 'due', label: 'للمراجعة' },
  { value: 'active', label: 'الكل' },
  { value: 'mastered', label: 'أُتقنت' },
];

// Échéance lisible : « اليوم », « متأخرة ٣ أيام », « بعد ٧ أيام », « أُتقنت ».
const dueLabel = (m, today) => {
  if (m.mastered) return { text: 'أُتقنت', late: false };
  const d = diffDays(today, m.due);
  if (d === 0) return { text: 'اليوم', late: true };
  if (d < 0) return { text: d === -1 ? 'متأخرة يوماً' : `متأخرة ${-d} أيام`, late: true };
  if (d === 1) return { text: 'غداً', late: false };
  return { text: `بعد ${d} أيام`, late: false };
};

const MistakeItem = ({ item, text, today, onLongPress }) => {
  const due = dueLabel(item, today);
  return (
    <TouchableOpacity style={styles.item} onLongPress={onLongPress} activeOpacity={0.9} delayLongPress={400}>
      <View style={styles.itemHeader}>
        <Text style={styles.ayah}>آية {item.a}</Text>
        {item.type ? (
          <View style={styles.typeChip}><Text style={styles.typeText}>{FAULT_LABELS[item.type]}</Text></View>
        ) : null}
        <Text style={[styles.due, due.late && styles.dueLate]}>{due.text}</Text>
      </View>
      {text ? <Text style={styles.verse} numberOfLines={1}>{text}</Text> : null}
      <View style={styles.ladderRow}>
        <ReviewLadder step={item.step} mastered={item.mastered} />
        <Text style={styles.count}>
          {item.wrongCount > 1 ? `أخطأت فيها ${item.wrongCount} مرات` : 'خطأ واحد'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const EmptyState = ({ tab, hasAny, onStart }) => {
  const message = !hasAny
    ? 'لم تسجّل أي خطأ بعد. عند الضغط على « أخطأت » في الاختبار، تظهر الآية هنا لتراجعها في الوقت المناسب.'
    : tab === 'due'
      ? 'لا توجد آيات للمراجعة اليوم. أحسنت!'
      : tab === 'mastered'
        ? 'لم تُتقن أي آية بعد. كل آية تحتاج ٦ مراجعات صحيحة متباعدة.'
        : 'لا توجد آيات.';
  return (
    <View style={styles.empty}>
      <Icon name="check" size={wp(28)} color={colors.primary} />
      <Text style={styles.emptyText}>{message}</Text>
      {!hasAny ? (
        <TouchableOpacity style={styles.emptyButton} onPress={onStart} activeOpacity={0.85}>
          <Text style={styles.emptyButtonText}>ابدأ اختباراً</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

// أخطاؤك : file de révision du jour, toutes les fautes, et les آيات أُتقنت.
const MistakesScreen = ({ navigation }) => {
  const { quranData } = useQuran();
  const { riwaya, progress } = useProgress();
  const [tab, setTab] = useState('due');
  const [removing, setRemoving] = useState(null);
  const today = toDayKey();

  const lists = useMemo(() => splitMistakes(progress?.mistakes ?? {}, today), [progress, today]);

  const sections = useMemo(() => {
    const groups = {};
    lists[tab].forEach(m => { (groups[m.s] = groups[m.s] || []).push(m); });
    return Object.keys(groups)
      .map(Number)
      .sort((a, b) => a - b)
      .map(s => ({ surah: s, title: quranData?.getSurahName(s) ?? `سورة ${s}`, data: groups[s] }));
  }, [lists, tab, quranData]);

  // Résumé de la file du jour par sourate : « ٤ من البقرة · ٢ من آل عمران ».
  const dueSummary = useMemo(() => {
    const counts = {};
    lists.due.forEach(m => { counts[m.s] = (counts[m.s] || 0) + 1; });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([s, n]) => `${n} من ${quranData?.getSurahName(Number(s)) ?? s}`)
      .join(' · ');
  }, [lists, quranData]);

  if (!progress) return <LoadingView message="جارٍ التحميل..." />;

  const hasAny = lists.active.length + lists.mastered.length > 0;
  const tabs = TABS.map(t => ({ ...t, label: `${t.label} ${lists[t.value].length}` }));
  const startReview = () => navigation.navigate('Review', { keys: lists.due.map(m => m.key), mode: 'due' });

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader
          title="أخطاؤك"
          subtitle={`رواية ${RIWAYAT[riwaya]?.nameAr ?? ''}`}
          onBack={() => navigation.goBack()}
        />

        <SectionList
          sections={sections}
          keyExtractor={item => item.key}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.top}>
              {hasAny ? (
                <View style={styles.hero}>
                  <View style={styles.heroTexts}>
                    <Text style={styles.heroLabel}>مراجعة اليوم</Text>
                    <Text style={styles.heroValue}>
                      {lists.due.length > 0 ? `${lists.due.length} ${lists.due.length === 1 ? 'موضع' : 'مواضع'}` : 'لا شيء اليوم'}
                    </Text>
                    {dueSummary ? <Text style={styles.heroSub} numberOfLines={1}>{dueSummary}</Text> : null}
                  </View>
                  {lists.due.length > 0 ? (
                    <TouchableOpacity style={styles.heroButton} onPress={startReview} activeOpacity={0.85}>
                      <Text style={styles.heroButtonText}>ابدأ</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              ) : null}
              {hasAny ? <SegmentedControl options={tabs} value={tab} onChange={setTab} /> : null}
            </View>
          }
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionCount}>{section.data.length}</Text>
            </View>
          )}
          renderItem={({ item }) => (
            <MistakeItem
              item={item}
              today={today}
              text={quranData?.getVerseText(item.s, item.a)}
              onLongPress={() => setRemoving(item)}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={<EmptyState tab={tab} hasAny={hasAny} onStart={() => navigation.navigate('Tests')} />}
          ListFooterComponent={hasAny ? <Text style={styles.hint}>اضغط مطولاً على آية لحذفها من القائمة</Text> : null}
        />
      </View>

      <ChoiceModal
        visible={!!removing}
        title="حذف من أخطائك"
        message={removing ? `${quranData?.getSurahName(removing.s) ?? ''} · آية ${removing.a}` : ''}
        onRequestClose={() => setRemoving(null)}
        actions={[
          { label: 'إلغاء', variant: 'secondary', onPress: () => setRemoving(null) },
          {
            label: 'حذف',
            variant: 'error',
            onPress: () => {
              removeMistake(riwaya, removing.key);
              setRemoving(null);
            },
          },
        ]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  content: { padding: wp(16), paddingBottom: wp(32) },
  top: { gap: wp(10), marginBottom: wp(4) },

  hero: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(12),
    backgroundColor: colors.primary,
    borderRadius: wp(18),
    padding: wp(14),
  },
  heroTexts: { flex: 1 },
  heroLabel: { textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.goldButton },
  heroValue: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(24), color: colors.textLight },
  heroSub: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(12), color: '#DDE9E1' },
  heroButton: {
    minHeight: wp(48),
    paddingHorizontal: wp(20),
    borderRadius: wp(14),
    backgroundColor: colors.goldButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroButtonText: { fontFamily: fonts.uiBold, fontSize: fp(16), color: colors.textPrimary },

  sectionHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: wp(12),
    marginBottom: wp(6),
  },
  sectionTitle: { fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textPrimary },
  sectionCount: { fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.slogan },
  separator: { height: wp(8) },

  item: {
    backgroundColor: colors.bgWhite,
    borderRadius: wp(16),
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingVertical: wp(10),
    paddingHorizontal: wp(12),
    gap: wp(4),
  },
  itemHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  ayah: { fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textPrimary },
  typeChip: { backgroundColor: '#FBE9E7', borderRadius: wp(6), paddingVertical: wp(1), paddingHorizontal: wp(7) },
  typeText: { fontFamily: fonts.uiMedium, fontSize: fp(10), lineHeight: fp(16), includeFontPadding: false, color: '#9C2F2F' },
  due: { marginRight: 'auto', fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.textSecondary },
  dueLate: { color: colors.error },
  verse: {
    textAlign: 'right',
    writingDirection: 'rtl',
    fontFamily: 'ScheherazadeNew_400Regular',
    fontSize: fp(18),
    color: '#000',
  },
  ladderRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  count: { fontFamily: fonts.ui, fontSize: fp(11), color: colors.textSecondary },

  empty: { alignItems: 'center', gap: wp(10), paddingVertical: wp(32), paddingHorizontal: wp(16) },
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
  hint: { textAlign: 'center', marginTop: wp(16), fontFamily: fonts.ui, fontSize: fp(11), color: colors.textSecondary },
});

export default MistakesScreen;
