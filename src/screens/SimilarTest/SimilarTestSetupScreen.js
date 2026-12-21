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
import BottomSheetSelect from '../../components/BottomSheetSelect';
import selectStyles from '../../components/shared/selectStyles';
import LoadingView from '../../components/LoadingView';
import useMutashabihat from '../../hooks/useMutashabihat';
import useScope from '../../hooks/useScope';
import { RIWAYAT } from '../../data/riwayat';
import { showMessage } from '../../utils/notify';
import { PLACE_OPTIONS } from '../Mutashabihat/helpers';
import { testGroups } from './testFilter';
import { TEST_SIZE } from './pickTest';
import WideBackdrop from '../../components/shared/WideBackdrop';

const KINDS = [
  { value: 'scope', label: 'نطاق حفظي' },
  { value: 'part', label: 'جزء من القرآن' },
  { value: 'surahs', label: 'بين السور' },
];
const PARTS_ONLY = PLACE_OPTIONS.filter(o => o.range);
const MAX_SURAHS = 4;

// Réglage du test des متشابهات : seulement « où ». Le reste est fixe (10 groupes, rotation).
const SimilarTestSetupScreen = ({ navigation }) => {
  const sim = useMutashabihat();
  const scope = useScope();
  const [kind, setKind] = useState('scope');
  const [place, setPlace] = useState(PARTS_ONLY[0].value);
  const [surahs, setSurahs] = useState([]);

  const surahOptions = useMemo(
    () => Array.from({ length: 114 }, (_, i) => ({ value: i + 1, label: sim.surahName(i + 1) })),
    [sim.riwaya, sim.loading],
  );

  const count = useMemo(
    () => (sim.loading || scope.loading ? 0 : testGroups(sim, scope.set, { kind, place, surahs }).groups.length),
    [sim.loading, scope.loading, scope.set, kind, place, surahs],
  );

  if (sim.loading || scope.loading) return <LoadingView message="جارٍ التحميل..." />;

  const pickSurahs = (list) => {
    if (list.length > MAX_SURAHS) { showMessage('أربع سور على الأكثر'); return; }
    setSurahs([...list].sort((x, y) => x - y));
  };
  const start = () => navigation.navigate('SimilarTest', { kind, place, surahs });
  const hint = kind === 'surahs' && surahs.length < 2
    ? 'اختر سورتين على الأقل'
    : count === 0 ? 'لا توجد متشابهات في هذا الاختيار' : null;

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <WideBackdrop />
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader
          title="اختبار المتشابهات"
          subtitle={`رواية ${RIWAYAT[sim.riwaya]?.nameAr ?? ''}`}
          onBack={() => navigation.goBack()}
        />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.lead}>
            تظهر لك بداية آية لها متشابهات، فتكمل من حفظك ثم ترى الجواب وما يشبهه.
          </Text>
          <SegmentedControl options={KINDS} value={kind} onChange={setKind} />

          {kind === 'scope' ? (
            <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('MemorizationScope')} activeOpacity={0.8}>
              <Icon name="layers" size={wp(18)} color={colors.secondary} />
              <Text style={styles.rowText}>{scope.hizbs.length ? `${scope.hizbs.length} حزباً في نطاق حفظك` : 'لم تحدّد نطاق حفظك بعد'}</Text>
              <Text style={styles.rowAction}>{scope.hizbs.length ? 'تغيير' : 'حدّد'}</Text>
            </TouchableOpacity>
          ) : kind === 'part' ? (
            <BottomSheetSelect
              title="الموضع"
              options={PARTS_ONLY}
              value={place}
              onChange={setPlace}
              triggerStyle={selectStyles.trigger}
              textStyle={selectStyles.text}
            />
          ) : (
            <BottomSheetSelect
              title="اختر من سورتين إلى أربع"
              options={surahOptions}
              value={surahs}
              onChange={pickSurahs}
              multiple
              displayText={surahs.length ? surahs.map(sim.surahName).join('، ') : 'اختر من سورتين إلى أربع'}
              triggerStyle={selectStyles.addTrigger}
              textStyle={selectStyles.text}
            />
          )}

          <View style={styles.summary}>
            <Text style={styles.summaryValue}>{count}</Text>
            <Text style={styles.summaryText}>
              {`مجموعة متاحة · ${Math.min(count, TEST_SIZE)} أسئلة في هذا الاختبار`}
            </Text>
          </View>
          {hint ? <Text style={styles.hint}>{hint}</Text> : null}
        </ScrollView>

        <TouchableOpacity
          style={[styles.start, count === 0 && styles.startOff]}
          onPress={start}
          disabled={count === 0}
          activeOpacity={0.85}
        >
          <Text style={styles.startText}>ابدأ</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  content: { padding: wp(16), gap: wp(12) },
  lead: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(13), lineHeight: fp(22), color: colors.textSecondary },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(10),
    minHeight: wp(52),
    paddingHorizontal: wp(12),
    borderRadius: wp(14),
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.bgWhite,
  },
  rowText: { flex: 1, textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(14), color: colors.textPrimary },
  rowAction: { fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.primary },
  summary: { flexDirection: 'row-reverse', alignItems: 'baseline', gap: wp(8), paddingHorizontal: wp(4) },
  summaryValue: { fontFamily: fonts.uiBold, fontSize: fp(26), color: colors.primary },
  summaryText: { flex: 1, textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(13), color: colors.textSecondary },
  hint: { textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.error, paddingHorizontal: wp(4) },
  start: { margin: wp(16), minHeight: wp(52), borderRadius: wp(14), backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  startOff: { opacity: 0.45 },
  startText: { fontFamily: fonts.uiBold, fontSize: fp(17), color: colors.textLight },
});

export default SimilarTestSetupScreen;
