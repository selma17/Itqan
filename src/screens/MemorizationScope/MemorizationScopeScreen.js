import React, { useEffect, useMemo, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, StyleSheet } from 'react-native';
import { Text } from '../../components/shared/AppText';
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
import SegmentedControl from '../../components/shared/SegmentedControl';
import { PARTS, CATEGORY_OPTIONS } from '../GeneralPartsSelection/partsConfig';
import { RIWAYAT } from '../../data/riwayat';
import WideBackdrop from '../../components/shared/WideBackdrop';

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Dégradé des cases, du حزب 1 (vert) au حزب 60 (or foncé), en passant par un vert d'eau.
// Toutes les teintes restent assez sombres pour un chiffre blanc.
const STOPS = [[0x24, 0x5A, 0x3A], [0x2B, 0x6B, 0x6A], [0x8A, 0x6A, 0x12]];
const hex = (n) => Math.round(n).toString(16).padStart(2, '0');
const hizbColor = (h) => {
  const t = (h - 1) / (HIZB_COUNT - 1);
  const [a, b, k] = t < 0.5 ? [STOPS[0], STOPS[1], t * 2] : [STOPS[1], STOPS[2], (t - 0.5) * 2];
  return `#${a.map((v, i) => hex(v + (b[i] - v) * k)).join('')}`;
};

// Raccourcis : au Maghreb, on mémorise souvent à partir de la fin (حزب سبّح, puis عمّ…).
const PRESETS = [
  { label: 'عمّ وسبّح', hizbs: range(59, 60) },
  { label: 'القرآن كله', hizbs: range(1, 60) },
  { label: 'مسح الكل', hizbs: [] },
];

// نطاق حفظي : les ahzab mémorisés. Sert aux المتشابهات (« في حفظي ») et plus tard aux statistiques.
const MemorizationScopeScreen = ({ navigation }) => {
  const scope = useScope();
  const sim = useMutashabihat();
  const [selected, setSelected] = useState(null);
  const [category, setCategory] = useState('quarters');

  useEffect(() => {
    if (!scope.loading && selected === null) setSelected(new Set(scope.hizbs));
  }, [scope.loading]);

  const count = useMemo(() => {
    if (!selected || !sim.index) return null;
    return sim.index.groups.filter(g => inScope(g, selected, sim.hizbOf)).length;
  }, [selected, sim.index]);

  // Une partie (ربع، نصف…) : cochée si tous ses ahzab le sont ; la toucher l'ajoute ou la retire.
  const partOn = (p) => !!selected && range(p.hizbFrom, p.hizbTo).every(h => selected.has(h));
  const togglePart = (p) => setSelected(prev => {
    const next = new Set(prev);
    const hs = range(p.hizbFrom, p.hizbTo);
    if (hs.every(h => next.has(h))) hs.forEach(h => next.delete(h)); else hs.forEach(h => next.add(h));
    return next;
  });

  const toggle = (h) => setSelected(prev => {
    const next = new Set(prev);
    if (next.has(h)) next.delete(h); else next.add(h);
    return next;
  });

  const save = async () => {
    await saveScope(scope.riwaya, [...selected]);
    showMessage('تم حفظ نطاق حفظك');
    navigation.goBack();
  };

  const changed = selected && (selected.size !== scope.hizbs.length || scope.hizbs.some(h => !selected.has(h)));

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <WideBackdrop />
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader title="نطاق حفظي" subtitle={`رواية ${RIWAYAT[scope.riwaya]?.nameAr ?? ''} · اختر ما تحفظه`} onBack={() => navigation.goBack()} />

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.presets}>
            {PRESETS.map(p => (
              <TouchableOpacity key={p.label} style={styles.preset} onPress={() => setSelected(new Set(p.hizbs))} activeOpacity={0.8}>
                <Text style={styles.presetText}>{p.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <SegmentedControl options={CATEGORY_OPTIONS} value={category} onChange={setCategory} />
          <View style={styles.parts}>
            {PARTS[category].map(p => {
              const on = partOn(p);
              return (
                <TouchableOpacity
                  key={p.id}
                  style={[styles.preset, styles.part, { flexBasis: PARTS[category].length > 4 ? '31%' : 0 }, on && styles.presetOn]}
                  onPress={() => togglePart(p)}
                  activeOpacity={0.8}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                >
                  <Text style={[styles.presetText, on && styles.presetTextOn]} numberOfLines={1} adjustsFontSizeToFit>{p.label}</Text>
                  <Text style={[styles.partSub, on && styles.presetTextOn]}>{`${p.hizbFrom} – ${p.hizbTo}`}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* 10 rangées de 6 (pas de flexWrap : Android réservait une hauteur en trop sous la grille). */}
          <View style={styles.grid}>
            {range(0, HIZB_COUNT / 6 - 1).map(r => (
              <View key={r} style={styles.gridRow}>
                {range(r * 6 + 1, r * 6 + 6).map(h => {
                  const on = !!selected?.has(h);
                  const c = hizbColor(h);
                  return (
                    <TouchableOpacity
                      key={h}
                      style={[styles.cell, on ? { backgroundColor: c, borderColor: c } : { borderColor: `${c}55` }]}
                      onPress={() => toggle(h)}
                      activeOpacity={0.8}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: on }}
                      accessibilityLabel={`الحزب ${h}`}
                    >
                      <Text style={[styles.cellText, { color: on ? colors.textLight : c }]}>{h}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>

          <Text style={styles.hint}>
            يُستعمل هذا النطاق في المتشابهات لعرض الآيات المتشابهة بين ما تحفظه فقط، وهو خاص بهذه الرواية.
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
  presetOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  presetTextOn: { color: colors.textLight },
  parts: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: wp(6) },
  part: { flexGrow: 1, minWidth: 0, paddingHorizontal: wp(6), alignItems: 'center', paddingVertical: wp(4), borderRadius: wp(12) },
  partSub: { fontFamily: fonts.ui, fontSize: fp(10), color: colors.textSecondary },
  grid: { gap: wp(6) },
  gridRow: { flexDirection: 'row-reverse', gap: wp(6) },
  cell: {
    flex: 1,
    height: wp(46),
    borderRadius: wp(10),
    borderWidth: 1.5,
    backgroundColor: colors.bgWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: { fontFamily: fonts.uiBold, fontSize: fp(15) },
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
