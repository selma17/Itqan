import React, { useState } from 'react';
import { View, SectionList, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../../components/shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import FormHeader from '../../components/shared/FormHeader';
import SegmentedControl from '../../components/shared/SegmentedControl';
import LoadingView from '../../components/LoadingView';
import WideBackdrop from '../../components/shared/WideBackdrop';
import JournalItem from '../../components/tadabbur/JournalItem';
import useTadabbur from '../../hooks/useTadabbur';
import useToday from '../../hooks/useToday';
import { useQuran } from '../../context/QuranContext';
import { actsText, actsThisMonth, journalEntries, notesText, parseKey } from '../../utils/tadabbur';

const FILTERS = [
  { value: 'all', label: 'الكل' },
  { value: 'note', label: 'خواطر' },
  { value: 'act', label: 'أعمال' },
];

// تدبّراتي : خواطر et أعمال, rangés par sourate dans l'ordre du mushaf.
const JournalScreen = ({ navigation }) => {
  const { texts, data, loading, refOf, textOf } = useTadabbur();
  const { quranData } = useQuran();
  const today = useToday();
  const [filter, setFilter] = useState('all');

  if (loading) return <LoadingView message="جارٍ التحميل..." />;

  const bySurah = {};
  journalEntries(data)
    .filter(e => filter === 'all' || e.type === filter)
    .map(e => ({ ...e, rk: texts.toRiwaya(e.hk) }))
    .filter(e => e.rk)
    .forEach(e => {
      const [s, a] = parseKey(e.rk);
      (bySurah[s] = bySurah[s] || []).push({ ...e, a });
    });
  const sections = Object.keys(bySurah).map(Number).sort((a, b) => a - b)
    .map(s => ({ title: quranData.getSurahName(s), data: bySurah[s].sort((x, y) => x.a - y.a || y.at - x.at) }));

  const notes = Object.keys(data.notes).length;
  const acts = actsThisMonth(data, today);
  const subtitle = [notes ? notesText(notes) : null, acts ? actsText(acts) : null].filter(Boolean).join(' · ');

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <WideBackdrop />
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader title="تدبّراتي" subtitle={subtitle || null} onBack={() => navigation.goBack()} />
        <View style={styles.filters}><SegmentedControl options={FILTERS} value={filter} onChange={setFilter} /></View>
        <SectionList
          sections={sections}
          keyExtractor={e => e.key}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section }) => <Text style={styles.surah}>{section.title}</Text>}
          renderItem={({ item }) => (
            <JournalItem
              type={item.type}
              at={item.at}
              refText={refOf(item.rk)}
              verse={textOf(item.rk)}
              text={item.type === 'act' ? texts.actionById(item.id)?.text : item.text}
              onPress={() => navigation.navigate('Meaning', { key: item.rk, tab: item.type === 'act' ? 'amal' : undefined })}
              style={styles.item}
            />
          )}
          ListEmptyComponent={<Text style={styles.empty}>لا شيء هنا بعد. اكتب خاطرة في بطاقة المعنى لتجدها هنا.</Text>}
        />
        <Text style={styles.footer}>خواطرك وأعمالك محفوظة على هاتفك فقط</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  filters: { paddingHorizontal: wp(14), paddingTop: wp(12) },
  content: { paddingHorizontal: wp(14), paddingBottom: wp(12), flexGrow: 1 },
  surah: { textAlign: 'right', marginTop: wp(8), marginBottom: wp(4), paddingHorizontal: wp(4), fontFamily: fonts.uiBold, fontSize: fp(14), lineHeight: fp(25), color: colors.textSecondary },
  item: { marginBottom: wp(8), backgroundColor: colors.bgWhite, borderRadius: wp(16), borderWidth: 1, borderColor: colors.borderLight },
  empty: { textAlign: 'center', paddingVertical: wp(40), paddingHorizontal: wp(20), fontFamily: fonts.uiMedium, fontSize: fp(15), lineHeight: fp(27), color: colors.textSecondary },
  footer: { textAlign: 'center', paddingVertical: wp(8), fontFamily: fonts.ui, fontSize: fp(12), lineHeight: fp(21), color: colors.textSecondary },
});

export default JournalScreen;
