import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import FormHeader from '../../components/shared/FormHeader';
import useScope from '../../hooks/useScope';
import useMutashabihat from '../../hooks/useMutashabihat';
import { HIZB_COUNT, saveScope } from '../../services/scopeStore';
import { inScope } from '../../utils/mutashabihat';
import { showMessage } from '../../utils/notify';

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Raccourcis : au Maghreb, on mémorise souvent à partir de la fin (حزب سبّح, puis عمّ…).
const PRESETS = [
  { label: 'عمّ وسبّح', hizbs: range(59, 60) },
  { label: 'آخر ١٠ أحزاب', hizbs: range(51, 60) },
  { label: 'النصف الثاني', hizbs: range(31, 60) },
  { label: 'القرآن كله', hizbs: range(1, 60) },
  { label: 'مسح الكل', hizbs: [] },
];

// نطاق حفظي : les ahzab mémorisés. Sert aux المتشابهات (« في حفظي ») et plus tard aux statistiques.
const MemorizationScopeScreen = ({ navigation }) => {
  const scope = useScope();
  const sim = useMutashabihat();
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!scope.loading && selected === null) setSelected(new Set(scope.hizbs));
  }, [scope.loading]);

  const count = useMemo(() => {
    if (!selected || !sim.index) return null;
    return sim.index.groups.filter(g => inScope(g, selected, sim.hizbOf)).length;
  }, [selected, sim.index]);

  const toggle = (h) => setSelected(prev => {
    const next = new Set(prev);
    if (next.has(h)) next.delete(h); else next.add(h);
    return next;
  });

  const save = async () => {
    await saveScope([...selected]);
    showMessage('تم حفظ نطاق حفظك');
    navigation.goBack();
  };

  const changed = selected && (selected.size !== scope.hizbs.length || scope.hizbs.some(h => !selected.has(h)));

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader title="نطاق حفظي" subtitle="اختر الأحزاب التي تحفظها" onBack={() => navigation.goBack()} />

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.presets}>
            {PRESETS.map(p => (
              <TouchableOpacity key={p.label} style={styles.preset} onPress={() => setSelected(new Set(p.hizbs))} activeOpacity={0.8}>
                <Text style={styles.presetText}>{p.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.grid}>
            {range(1, HIZB_COUNT).map(h => {
              const on = !!selected?.has(h);
              return (
                <TouchableOpacity
                  key={h}
                  style={[styles.cell, on && styles.cellOn]}
                  onPress={() => toggle(h)}
                  activeOpacity={0.8}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`الحزب ${h}`}
                >
                  <Text style={[styles.cellText, on && styles.cellTextOn]}>{h}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.hint}>
            يُستعمل هذا النطاق في المتشابهات لعرض الآيات المتشابهة بين ما تحفظه فقط، وهو مشترك بين كل الروايات.
          </Text>
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.footerTexts}>
            <Text style={styles.footerValue}>{selected ? `${selected.size} حزباً` : ''}</Text>
            {count !== null ? <Text style={styles.footerSub}>{`${count} مجموعة متشابهات في نطاقك`}</Text> : null}
          </View>
          <TouchableOpacity style={[styles.save, !changed && styles.saveOff]} onPress={save} disabled={!changed} activeOpacity={0.85}>
            <Text style={styles.saveText}>حفظ</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  content: { padding: wp(16), paddingBottom: wp(24), gap: wp(12) },
  presets: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: wp(6) },
  preset: {
    minHeight: wp(38),
    paddingHorizontal: wp(12),
    borderRadius: wp(19),
    borderWidth: 1,
    borderColor: '#E3D193',
    backgroundColor: colors.bgWhite,
    justifyContent: 'center',
  },
  presetText: { fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.textPrimary },
  grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: wp(6) },
  cell: {
    width: '14.9%',
    aspectRatio: 1.15,
    borderRadius: wp(10),
    borderWidth: 1.5,
    borderColor: colors.borderLight,
    backgroundColor: colors.bgWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  cellText: { fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textSecondary },
  cellTextOn: { color: colors.textLight },
  hint: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(11), lineHeight: fp(19), color: colors.textSecondary },
  footer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(12),
    margin: wp(16),
    marginTop: 0,
    padding: wp(12),
    borderRadius: wp(16),
    backgroundColor: colors.primary,
  },
  footerTexts: { flex: 1 },
  footerValue: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(18), color: colors.textLight },
  footerSub: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(11), color: '#DDE9E1' },
  save: { minHeight: wp(46), paddingHorizontal: wp(22), borderRadius: wp(14), backgroundColor: colors.goldButton, alignItems: 'center', justifyContent: 'center' },
  saveOff: { opacity: 0.5 },
  saveText: { fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textPrimary },
});

export default MemorizationScopeScreen;
