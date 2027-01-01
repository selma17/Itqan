import React, { useMemo, useState } from 'react';
import { View, TouchableOpacity, FlatList, StatusBar, StyleSheet } from 'react-native';
import { Text } from '../../components/shared/AppText';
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
import BottomSheetSelect from '../../components/BottomSheetSelect';
import selectStyles from '../../components/shared/selectStyles';
import { useQuran } from '../../context/QuranContext';
import { RIWAYAT } from '../../data/riwayat';
import { FAULT_LABELS } from '../../constants/faultTypes';
import useProgress from '../../hooks/useProgress';
import { removeMistake } from '../../services/progressStore';
import { splitMistakes } from '../../utils/progressStats';
import { diffDays, toDayKey } from '../../utils/dates';
import { paceText } from '../../utils/spacedRepetition';
import { getReviewPace } from '../../services/reviewPace';
import { getMutashabihatIndex } from '../../hooks/useMutashabihat';
import { MeaningButton } from '../../components/tadabbur/ui';
import WideBackdrop from '../../components/shared/WideBackdrop';

const ALL_SURAHS = 0;

// Fautes que le sens aide à corriger : la fin de la آية, l'ordre des mots, les متشابهات.
const MEANING_FAULTS = ['end', 'order', 'similar'];

const TABS = [
  { value: 'due', label: 'للمراجعة' },
  { value: 'active', label: 'الكل' },
  { value: 'mastered', label: 'أتقنت' },
];

// Échéance lisible : « اليوم », « متأخرة ٣ أيام », « بعد ٧ أيام », « أتقنت ».
const dueLabel = (m, today) => {
  if (m.mastered) return { text: 'أتقنت', late: false };
  const d = diffDays(today, m.due);
  if (d === 0) return { text: 'اليوم', late: true };
  if (d < 0) return { text: d === -1 ? 'متأخرة يوماً' : `متأخرة ${-d} أيام`, late: true };
  if (d === 1) return { text: 'غداً', late: false };
  return { text: `بعد ${d} أيام`, late: false };
};

// onSimilar : ouvre la comparaison quand la faute est « متشابه » et que la آية a un groupe.
const MistakeItem = ({ item, text, today, onLongPress, first, onSimilar, onMeaning }) => {
  const strong = MEANING_FAULTS.includes(item.type);
  const due = dueLabel(item, today);
  return (
    <TouchableOpacity
      style={[styles.item, !first && styles.itemDivider]}
      onLongPress={onLongPress}
      activeOpacity={0.9}
      delayLongPress={400}
    >
      <View style={styles.itemHeader}>
        <Text style={styles.ayah}>آية {item.a}</Text>
        {item.type && onSimilar ? (
          <TouchableOpacity style={[styles.typeChip, styles.typeLink]} onPress={onSimilar} activeOpacity={0.7} hitSlop={8}>
            <Text style={styles.typeText}>{FAULT_LABELS[item.type]}</Text>
            <Icon name="chevron-left" size={wp(12)} color="#9C2F2F" />
          </TouchableOpacity>
        ) : item.type ? (
          <View style={styles.typeChip}><Text style={styles.typeText}>{FAULT_LABELS[item.type]}</Text></View>
        ) : null}
        <Text style={[styles.due, due.late && styles.dueLate]}>{due.text}</Text>
        {strong ? null : <MeaningButton onPress={onMeaning} />}
      </View>
      {text ? <Text style={styles.verse} numberOfLines={1}>{text}</Text> : null}
      <View style={styles.ladderRow}>
        <ReviewLadder step={item.step} mastered={item.mastered} />
        <Text style={styles.count}>
          {item.wrongCount > 1 ? `أخطأت فيها ${item.wrongCount} مرات` : 'خطأ واحد'}
        </Text>
      </View>
      {strong ? <MeaningButton wide label="افهم المعنى لتثبت الحفظ" onPress={onMeaning} /> : null}
    </TouchableOpacity>
  );
};

// Une carte par sourate : la première آية visible, les autres en dépliant la carte.
const SurahCard = ({ group, expanded, onToggle, today, getText, onLongPress, similarOf, onMeaning }) => {
  const more = group.data.length - 1;
  const shown = expanded ? group.data : group.data.slice(0, 1);
  return (
    <View style={styles.card}>
      <TouchableOpacity style={styles.cardHeader} onPress={more > 0 ? onToggle : undefined} activeOpacity={more > 0 ? 0.7 : 1}>
        <Text style={styles.cardTitle} numberOfLines={1}>{group.title}</Text>
        <View style={styles.cardCount}>
          <Text style={styles.cardCountText}>{group.data.length}</Text>
        </View>
        {more > 0 ? (
          <View style={styles.cardToggle}>
            <Text style={styles.cardToggleText}>{expanded ? 'إخفاء' : `+${more} أخرى`}</Text>
            <View style={expanded && styles.flip}>
              <Icon name="chevron-down" size={wp(16)} color={colors.primary} />
            </View>
          </View>
        ) : null}
      </TouchableOpacity>
      {shown.map((item, i) => (
        <MistakeItem
          key={item.key}
          item={item}
          first={i === 0}
          today={today}
          text={getText(item)}
          onLongPress={() => onLongPress(item)}
          onSimilar={similarOf(item)}
          onMeaning={() => onMeaning(item)}
        />
      ))}
    </View>
  );
};

const EmptyState = ({ tab, hasAny, onStart, filtered }) => {
  const message = !hasAny
    ? 'لم تسجّل أي خطأ بعد. عند الضغط على « أخطأت » في الاختبار، تظهر الآية هنا لتراجعها في الوقت المناسب.'
    : tab === 'due'
      ? 'لا توجد آيات للمراجعة اليوم. أحسنت!'
      : tab === 'mastered'
        ? `لم تتقن أي آية بعد. كل آية تحتاج ${paceText(getReviewPace())}.`
        : 'لا توجد آيات.';
  const text = hasAny && filtered ? 'لا توجد آيات من هذه السورة هنا.' : message;
  return (
    <View style={styles.empty}>
      <Icon name="check" size={wp(28)} color={colors.primary} />
      <Text style={styles.emptyText}>{text}</Text>
      {!hasAny ? (
        <TouchableOpacity style={styles.emptyButton} onPress={onStart} activeOpacity={0.85}>
          <Text style={styles.emptyButtonText}>ابدأ اختباراً</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

// أخطاؤك : file de révision du jour, toutes les fautes, et les آيات أتقنت.
const MistakesScreen = ({ navigation }) => {
  const { quranData, rawData } = useQuran();
  const { riwaya, progress } = useProgress();
  const [tab, setTab] = useState('due');
  const [removing, setRemoving] = useState(null);
  const [surahFilter, setSurahFilter] = useState(ALL_SURAHS);
  const [expanded, setExpanded] = useState({});
  const today = toDayKey();

  const lists = useMemo(() => splitMistakes(progress?.mistakes ?? {}, today), [progress, today]);
  const surahName = (s) => quranData?.getSurahName(s) ?? `سورة ${s}`;

  // Filtre : sourates présentes dans أخطاؤك (toutes listes), avec leur nombre de آيات.
  const surahOptions = useMemo(() => {
    const counts = {};
    [...lists.active, ...lists.mastered].forEach(m => { counts[m.s] = (counts[m.s] || 0) + 1; });
    const list = Object.keys(counts).map(Number).sort((a, b) => a - b)
      .map(s => ({ value: s, label: surahName(s), badge: s, meta: `${counts[s]}` }));
    return [{ value: ALL_SURAHS, label: 'كل السور' }, ...list];
  }, [lists, quranData]);
  // Une sourate filtrée dont toutes les آيات ont été supprimées : retour à « كل السور ».
  const filter = surahOptions.some(o => o.value === surahFilter) ? surahFilter : ALL_SURAHS;

  const groups = useMemo(() => {
    const bySurah = {};
    lists[tab]
      .filter(m => filter === ALL_SURAHS || m.s === filter)
      .forEach(m => { (bySurah[m.s] = bySurah[m.s] || []).push(m); });
    return Object.keys(bySurah)
      .map(Number)
      .sort((a, b) => a - b)
      .map(s => ({ surah: s, title: surahName(s), data: bySurah[s] }));
  }, [lists, tab, filter, quranData]);

  // Une seule sourate affichée (filtre) : la carte est dépliée d'office.
  const isExpanded = (s) => filter !== ALL_SURAHS || !!expanded[s];
  const toggle = (s) => setExpanded(e => ({ ...e, [s]: !e[s] }));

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
      <WideBackdrop />
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader
          title="أخطاؤك"
          subtitle={`رواية ${RIWAYAT[riwaya]?.nameAr ?? ''}`}
          onBack={() => navigation.goBack()}
        />

        <FlatList
          data={groups}
          keyExtractor={g => String(g.surah)}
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
              {surahOptions.length > 2 ? (
                <BottomSheetSelect
                  title="عرض سورة"
                  options={surahOptions}
                  value={filter}
                  onChange={setSurahFilter}
                  triggerStyle={selectStyles.trigger}
                  textStyle={selectStyles.text}
                />
              ) : null}
              {hasAny ? <Text style={styles.hint}>اضغط مطولاً على آية لحذفها من القائمة</Text> : null}
            </View>
          }
          renderItem={({ item: group }) => (
            <SurahCard
              group={group}
              expanded={isExpanded(group.surah)}
              onToggle={() => toggle(group.surah)}
              today={today}
              getText={m => quranData?.getVerseText(m.s, m.a)}
              onLongPress={setRemoving}
              onMeaning={m => navigation.navigate('Meaning', { key: m.key })}
              similarOf={(m) => {
                if (m.type !== 'similar') return null;
                const id = getMutashabihatIndex(riwaya, rawData)?.byVerse[m.key]?.[0];
                return id ? () => navigation.navigate('SimilarCompare', { id }) : null;
              }}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <EmptyState tab={tab} hasAny={hasAny} filtered={filter !== ALL_SURAHS} onStart={() => navigation.popTo('Tests')} />
          }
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

  separator: { height: wp(10) },

  card: {
    backgroundColor: colors.bgWhite,
    borderRadius: wp(16),
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(8),
    paddingVertical: wp(10),
    paddingHorizontal: wp(12),
    backgroundColor: '#F4F0E2',
  },
  cardTitle: { flexShrink: 1, fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textPrimary },
  cardCount: {
    minWidth: wp(22),
    height: wp(22),
    paddingHorizontal: wp(6),
    borderRadius: wp(11),
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardCountText: { fontFamily: fonts.uiBold, fontSize: fp(11), lineHeight: fp(15), includeFontPadding: false, color: colors.textLight },
  cardToggle: { marginRight: 'auto', flexDirection: 'row-reverse', alignItems: 'center', gap: wp(4) },
  cardToggleText: { fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.primary },
  flip: { transform: [{ rotate: '180deg' }] },

  item: {
    paddingVertical: wp(10),
    paddingHorizontal: wp(12),
    gap: wp(4),
  },
  itemDivider: { borderTopWidth: 1, borderTopColor: colors.borderLight },
  itemHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  ayah: { fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textPrimary },
  typeChip: { backgroundColor: '#FBE9E7', borderRadius: wp(6), paddingVertical: wp(1), paddingHorizontal: wp(7) },
  typeLink: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(2) },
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
  hint: { textAlign: 'center', marginTop: -wp(4), fontFamily: fonts.ui, fontSize: fp(10), color: colors.textSecondary, opacity: 0.7 },
});

export default MistakesScreen;
