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
import BottomSheetSelect from '../../components/BottomSheetSelect';
import LoadingView from '../../components/LoadingView';
import GroupCard from '../../components/mutashabihat/GroupCard';
import { KINDS } from '../../components/mutashabihat/kinds';
import { KIND_ORDER } from '../../utils/mutashabihat';
import { RIWAYAT } from '../../data/riwayat';
import useMutashabihat from '../../hooks/useMutashabihat';
import useScope from '../../hooks/useScope';
import { toDayKey } from '../../utils/dates';
import { showMessage } from '../../utils/notify';
import { groupRefs, dueLabel, groupStatus, splitGroups, pickScopeGroups, PLACE_OPTIONS, placeRange, ALL } from './helpers';
import WideBackdrop from '../../components/shared/WideBackdrop';

// Groupes révisés au plus par jour, pour ne pas décourager.
const DAILY_LIMIT = 10;
const MAX_SURAHS = 4;
const BETWEEN = 'between';


const scopeLabel = (hizbs) => {
  if (!hizbs.length) return 'لم تحدّده بعد';
  if (hizbs.length === 60) return 'القرآن كله';
  const contiguous = hizbs[hizbs.length - 1] - hizbs[0] + 1 === hizbs.length;
  if (contiguous) return hizbs.length === 1 ? `الحزب ${hizbs[0]}` : `من الحزب ${hizbs[0]} إلى ${hizbs[hizbs.length - 1]}`;
  return `${hizbs.length} حزباً`;
};

const EmptyState = ({ tab, hasScope, onScope }) => {
  const text = tab === 'all'
    ? 'لا توجد متشابهات تطابق هذا الاختيار.'
    : tab === 'mine'
    ? 'لا توجد متشابهات في قائمتك بعد. تُضاف هنا عند اختيار « متشابه » بعد « أخطأت » في الاختبار، أو عند الخطأ في اختبار المتشابهات، أو بالنجمة في بطاقة المقارنة.'
    : !hasScope
      ? 'حدّد الأحزاب التي تحفظها لترى المتشابهات بين ما تحفظه.'
      : 'لا توجد متشابهات بين الأحزاب التي اخترتها.';
  return (
    <View style={styles.empty}>
      <Icon name="split" size={wp(28)} color={colors.primary} />
      <Text style={styles.emptyText}>{text}</Text>
      {tab === 'scope' && !hasScope ? (
        <TouchableOpacity style={styles.emptyButton} onPress={onScope} activeOpacity={0.85}>
          <Text style={styles.emptyButtonText}>حدّد نطاق حفظك</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

// المتشابهات : révision du jour, نطاق حفظي, et trois listes (متشابهاتي, في حفظي, الكل).
const MutashabihatScreen = ({ navigation }) => {
  const sim = useMutashabihat();
  const scope = useScope();
  const [tab, setTab] = useState('mine');
  // Filtre de l'onglet الكل : soit un موضع (partie ou حزب), soit 2 à 4 سور à croiser, jamais les deux.
  const [filterMode, setFilterMode] = useState('place');
  const [place, setPlace] = useState(ALL);
  const [surahs, setSurahs] = useState([]);
  // Filtre par type (بداية مشتركة، خاتمة مختلفة…), commun aux trois onglets.
  const [kind, setKind] = useState(ALL);
  const today = toDayKey();

  const lists = useMemo(() => {
    if (!sim.index || !sim.data) return null;
    return splitGroups({ index: sim.index, data: sim.data, scope: scope.set, hizbOf: sim.hizbOf, today, quizzable: sim.quizzable });
  }, [sim.index, sim.data, scope.set, today]);

  const surahOptions = useMemo(
    () => Array.from({ length: 114 }, (_, i) => ({ value: i + 1, label: sim.surahName(i + 1) })),
    [sim.riwaya, sim.loading],
  );

  if (sim.loading || scope.loading || !lists) return <LoadingView message="جارٍ التحميل..." />;

  const tracked = sim.data.groups;
  // Onglet الكل : partie du Coran, puis سورة, et éventuellement une deuxième سورة
  // (les متشابهات entre deux سور). La même سورة deux fois = متشابهات à l'intérieur d'elle.
  const filterAll = (groups) => {
    if (filterMode === 'place') {
      const range = placeRange(place);
      if (!range) return groups;
      return groups.filter(g => g.verses.some(v => { const h = sim.hizbOf(v.key); return h >= range[0] && h <= range[1]; }));
    }
    if (surahs.length < 2) return groups;
    // Groupes qui relient au moins deux des سور choisies.
    return groups.filter(g => new Set(g.verses.filter(v => surahs.includes(v.s)).map(v => v.s)).size >= 2);
  };
  const resetFilter = () => { setPlace(ALL); setSurahs([]); };
  const pickSurahs = (list) => {
    if (list.length > MAX_SURAHS) { showMessage('أربع سور على الأكثر'); return; }
    setSurahs([...list].sort((x, y) => x - y));
  };
  const tabList = tab === 'all' ? filterAll(lists.all) : lists[tab];
  const kindCounts = {};
  tabList.forEach(g => { kindCounts[g.kind] = (kindCounts[g.kind] || 0) + 1; });
  const kindChips = [ALL, ...KIND_ORDER.filter(k => kindCounts[k])];
  const activeKind = kindChips.includes(kind) ? kind : ALL;
  const kindOptions = kindChips.map(k => (k === ALL
    ? { value: ALL, label: 'كل الأنواع', meta: String(tabList.length) }
    : { value: k, label: KINDS[k].label, sub: KINDS[k].hint, meta: String(kindCounts[k]) }));
  const placeOptions = [PLACE_OPTIONS[0], { value: BETWEEN, label: 'بين السور…', sub: 'اختر من سورتين إلى أربع' }, ...PLACE_OPTIONS.slice(1)];
  const pickPlace = (v) => {
    if (v === BETWEEN) { setFilterMode('surahs'); resetFilter(); } else setPlace(v);
  };
  const shown = activeKind === ALL ? tabList : tabList.filter(g => g.kind === activeKind);

  const tabs = [
    { value: 'mine', label: `متشابهاتي ${lists.mine.length}` },
    { value: 'scope', label: `في حفظي ${lists.scope.length}` },
    { value: 'all', label: `الكل ${lists.all.length}` },
  ];

  const dueIds = lists.due.slice(0, DAILY_LIMIT).map(g => g.id);
  const startDue = () => navigation.navigate('SimilarQuiz', { ids: dueIds, mode: 'due' });
  const startScope = () => navigation.navigate('SimilarQuiz', { ids: pickScopeGroups(lists.scope, tracked, sim.quizzable), mode: 'scope' });
  const openScope = () => navigation.navigate('MemorizationScope');

  const caption = tab === 'mine'
    ? 'من أخطائك ومما أضفته، الأقرب موعداً أولاً'
    : tab === 'scope'
      ? 'مجموعات فيها آيتان على الأقل من الأحزاب التي تحفظها'
      : shown.length !== lists.all.length
        ? 'تطابق اختيارك'
        : 'كل المتشابهات المعروفة في هذه الرواية';

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <WideBackdrop />
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader
          title="المتشابهات"
          subtitle={`رواية ${RIWAYAT[sim.riwaya]?.nameAr ?? ''}`}
          onBack={() => navigation.goBack()}
        />

        <FlatList
          data={shown}
          keyExtractor={g => g.id}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          initialNumToRender={8}
          windowSize={7}
          ListHeaderComponent={
            <View style={styles.top}>
              <View style={styles.hero}>
                <View style={styles.heroTexts}>
                  <Text style={styles.heroLabel}>مراجعة اليوم</Text>
                  <Text style={styles.heroValue}>
                    {dueIds.length > 0 ? `${dueIds.length} ${dueIds.length === 1 ? 'مجموعة' : 'مجموعات'}` : 'لا شيء اليوم'}
                  </Text>
                  {lists.due.length > DAILY_LIMIT ? (
                    <Text style={styles.heroSub}>والباقي ({lists.due.length - DAILY_LIMIT}) في الأيام القادمة</Text>
                  ) : null}
                </View>
                {dueIds.length > 0 ? (
                  <TouchableOpacity style={styles.heroButton} onPress={startDue} activeOpacity={0.85}>
                    <Text style={styles.heroButtonText}>ابدأ</Text>
                  </TouchableOpacity>
                ) : null}
              </View>

              <TouchableOpacity style={styles.scopeRow} onPress={openScope} activeOpacity={0.8}>
                <Icon name="layers" size={wp(18)} color={colors.secondary} />
                <View style={styles.scopeTexts}>
                  <Text style={styles.scopeLabel}>نطاق حفظي</Text>
                  <Text style={styles.scopeValue} numberOfLines={1}>{scopeLabel(scope.hizbs)}</Text>
                </View>
                <Text style={styles.scopeAction}>تغيير</Text>
              </TouchableOpacity>

              <SegmentedControl options={tabs} value={tab} onChange={setTab} />

              {/* Deux menus côte à côte : النوع (tous les onglets) et الموضع (onglet الكل).
                  « بين السور… » dans الموضع remplace le menu par le choix des سور. */}
              <View style={styles.filters}>
                <View style={styles.filterCell}>
                  <BottomSheetSelect
                    title="نوع المتشابهات"
                    options={kindOptions}
                    value={activeKind}
                    onChange={setKind}
                    displayText={`النوع: ${activeKind === ALL ? 'الكل' : KINDS[activeKind].short}`}
                    triggerStyle={[styles.filterTrigger, activeKind !== ALL && styles.filterTriggerOn]}
                    textStyle={styles.filterText}
                  />
                </View>
                {tab === 'all' ? (
                  <View style={[styles.filterCell, styles.filterRow]}>
                    {filterMode === 'place' ? (
                      <View style={styles.flex}>
                        <BottomSheetSelect
                          title="الموضع"
                          options={placeOptions}
                          value={place}
                          onChange={pickPlace}
                          displayText={`الموضع: ${PLACE_OPTIONS.find(o => o.value === place)?.label ?? 'كل القرآن'}`}
                          triggerStyle={[styles.filterTrigger, place !== ALL && styles.filterTriggerOn]}
                          textStyle={styles.filterText}
                        />
                      </View>
                    ) : (
                      <>
                        <View style={styles.flex}>
                          <BottomSheetSelect
                            title="اختر من سورتين إلى أربع"
                            options={surahOptions}
                            value={surahs}
                            onChange={pickSurahs}
                            multiple
                            displayText={surahs.length ? surahs.map(sim.surahName).join('، ') : 'اختر السور'}
                            triggerStyle={[styles.filterTrigger, styles.filterTriggerOn]}
                            textStyle={styles.filterText}
                          />
                        </View>
                        <TouchableOpacity
                          style={styles.reset}
                          onPress={() => { setFilterMode('place'); resetFilter(); }}
                          accessibilityLabel="إلغاء اختيار السور"
                          hitSlop={6}
                        >
                          <Icon name="close" size={wp(18)} color={colors.primary} />
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                ) : null}
              </View>
              <Text style={styles.summary}>
                <Text style={styles.summaryCount}>{`${shown.length} ${shown.length === 1 ? 'مجموعة' : 'مجموعات'}`}</Text>
                {activeKind !== ALL ? ` · ${KINDS[activeKind].hint}` : ` · ${caption}`}
              </Text>
              {tab === 'all' && filterMode === 'surahs' && surahs.length === 1 ? (
                <Text style={styles.caption}>اختر سورة أخرى على الأقل لعرض المتشابهات بينهما</Text>
              ) : null}

              {tab === 'scope' && lists.scope.length > 0 ? (
                <TouchableOpacity style={styles.scopeTest} onPress={startScope} activeOpacity={0.85}>
                  <Icon name="list-checks" size={wp(19)} color={colors.goldButton} />
                  <Text style={styles.scopeTestText}>اختبرني في متشابهات حفظي</Text>
                </TouchableOpacity>
              ) : null}

              {tab === 'all' && shown.length > 0 && shown.length < lists.all.length ? (
                <TouchableOpacity
                  style={styles.scopeTest}
                  onPress={() => navigation.navigate('SimilarQuiz', { ids: pickScopeGroups(shown, tracked, sim.quizzable), mode: 'group' })}
                  activeOpacity={0.85}
                >
                  <Icon name="list-checks" size={wp(19)} color={colors.goldButton} />
                  <Text style={styles.scopeTestText}>اختبرني في هذه المتشابهات</Text>
                </TouchableOpacity>
              ) : null}

            </View>
          }
          renderItem={({ item: group }) => {
            const entry = tracked[group.id] || null;
            return (
              <GroupCard
                refs={groupRefs(group, sim.surahName)}
                marked={sim.markedOf(group)}
                kind={group.kind}
                count={group.verses.length}
                status={groupStatus(entry)}
                entry={entry}
                due={dueLabel(entry, today)}
                onPress={() => navigation.navigate('SimilarCompare', { id: group.id })}
              />
            );
          }}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={<EmptyState tab={tab} hasScope={scope.hizbs.length > 0} onScope={openScope} />}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  content: { padding: wp(16), paddingBottom: wp(32) },
  top: { gap: wp(10), marginBottom: wp(10) },
  filters: { flexDirection: 'row-reverse', gap: wp(8) },
  filterCell: { flex: 1, minWidth: 0 },
  filterRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(6) },
  flex: { flex: 1, minWidth: 0 },
  filterTrigger: {
    minHeight: wp(44),
    borderRadius: wp(12),
    borderWidth: 1.5,
    borderColor: '#E3D193',
    borderBottomWidth: 1.5,
    borderBottomColor: '#E3D193',
    backgroundColor: colors.bgWhite,
    paddingHorizontal: wp(10),
  },
  filterTriggerOn: { borderColor: colors.primary, borderBottomColor: colors.primary },
  filterText: { fontFamily: fonts.uiBold, fontSize: fp(13), color: colors.textPrimary },
  summary: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(12), lineHeight: fp(20), color: colors.textSecondary },
  summaryCount: { fontFamily: fonts.uiBold, color: colors.textPrimary },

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
  heroValue: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(22), color: colors.textLight },
  heroSub: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(11), color: '#DDE9E1' },
  heroButton: {
    minHeight: wp(48),
    paddingHorizontal: wp(20),
    borderRadius: wp(14),
    backgroundColor: colors.goldButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroButtonText: { fontFamily: fonts.uiBold, fontSize: fp(16), color: colors.textPrimary },

  scopeRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(10),
    backgroundColor: colors.bgWhite,
    borderRadius: wp(14),
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingVertical: wp(8),
    paddingHorizontal: wp(12),
    minHeight: wp(52),
  },
  scopeTexts: { flex: 1 },
  scopeLabel: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(11), color: colors.textSecondary },
  scopeValue: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textPrimary },
  scopeAction: { fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.primary },

  scopeTest: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(8),
    minHeight: wp(48),
    borderRadius: wp(14),
    backgroundColor: colors.primary,
  },
  scopeTestText: { fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textLight },

  reset: {
    width: wp(40),
    height: wp(40),
    borderRadius: wp(12),
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.bgWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(11), color: colors.textSecondary },
  separator: { height: wp(10) },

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
});

export default MutashabihatScreen;
