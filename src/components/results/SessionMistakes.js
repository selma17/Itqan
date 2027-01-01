import React, { useEffect, useMemo, useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';
import { useQuran } from '../../context/QuranContext';
import { FAULT_LABELS } from '../../constants/faultTypes';
import { setMistakeType } from '../../services/progressStore';
import { getTestSession, setSessionMistakeType, subscribeTestSession } from '../../services/testSessionLog';
import MistakeSheet from '../test/MistakeSheet';
import { getMutashabihatIndex } from '../../hooks/useMutashabihat';
import { confusionOptions } from '../../utils/mutashabihat';
import { recordConfusion } from '../../services/similarStore';
import { MeaningButton } from '../tadabbur/ui';
import { recordError } from '../../utils/errorReporting';

const MistakeRow = ({ mistake, surahName, text, onTag, onMeaning }) => {
  const moved = mistake.promptSurahNumber !== mistake.surahNumber || mistake.promptVerseNumber !== mistake.verseNumber;
  const ref = moved && mistake.promptSurahNumber === mistake.surahNumber
    ? `${surahName} ${mistake.promptVerseNumber} ← تعثّرت في ${mistake.verseNumber}`
    : `${surahName} · آية ${mistake.verseNumber}`;

  return (
    <View style={styles.row}>
      <View style={styles.rowHeader}>
        <Text style={styles.ref} numberOfLines={1}>{ref}</Text>
        <TouchableOpacity
          style={mistake.type ? styles.typeChip : styles.addChip}
          onPress={onTag}
          activeOpacity={0.7}
          hitSlop={8}
        >
          <Text style={mistake.type ? styles.typeText : styles.addText}>
            {mistake.type ? FAULT_LABELS[mistake.type] : '+ نوع الخطأ'}
          </Text>
        </TouchableOpacity>
        <MeaningButton onPress={onMeaning} />
      </View>
      {text ? <Text style={styles.verse} numberOfLines={2}>{text}</Text> : null}
    </View>
  );
};

// « أخطاء هذا الاختبار » : fautes du test qui vient de se terminer, avec ajout du type
// et un bouton pour les refaire tout de suite. Rien n'est affiché sans faute.
const SessionMistakes = ({ navigation }) => {
  const { quranData, rawData, activeRiwaya } = useQuran();
  // L'écran reste lié au test qui vient de finir, même si un autre commence ensuite.
  const [session, setSession] = useState(getTestSession);
  const [editing, setEditing] = useState(null); // { index, type, similarWith }

  useEffect(() => {
    const id = session?.id;
    return subscribeTestSession(s => { if (s?.id === id) setSession(s); });
  }, []);

  const mistakes = session?.mistakes ?? [];

  // « مع أي آية خلطت؟ » pour la آية en cours de classement (même riwaya que les données chargées).
  const editedKey = editing ? mistakes.find(m => m.index === editing.index)?.key : null;
  const similar = useMemo(() => {
    if (!editedKey || !quranData || session?.riwaya !== activeRiwaya) return null;
    const textOf = (key) => {
      const [s, a] = key.split(':').map(Number);
      return quranData.getVerseText(s, a) ?? '';
    };
    const refOf = (key) => {
      const [s, a] = key.split(':').map(Number);
      return `${quranData.getSurahName(s)} ${a}`;
    };
    return confusionOptions(getMutashabihatIndex(activeRiwaya, rawData), editedKey, textOf, refOf);
  }, [editedKey, quranData, rawData, activeRiwaya, session]);

  if (mistakes.length === 0) return null;

  const saveType = () => {
    const mistake = mistakes.find(m => m.index === editing.index);
    setEditing(null);
    if (!mistake) return;
    if (editing.type === 'similar' && similar?.groupIds.length && (mistake.type !== 'similar' || editing.similarWith)) {
      try {
        const chosen = similar.options.find(o => o.key === editing.similarWith);
        recordConfusion(session.riwaya, chosen ? [chosen.groupId] : similar.groupIds, { from: mistake.key, to: chosen?.key ?? null });
      } catch (e) {
        recordError(e, { source: 'recordConfusion' });
      }
    }
    if (mistake.type === editing.type) return;
    setSessionMistakeType(mistake.index, editing.type);
    setMistakeType(session.riwaya, mistake.key, mistake.type, editing.type);
  };

  // Chaque آية une seule fois, dans l'ordre du mushaf.
  const keys = [...new Map(mistakes.map(m => [m.key, m])).values()]
    .sort((a, b) => a.surahNumber - b.surahNumber || a.verseNumber - b.verseNumber)
    .map(m => m.key);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.diamond} />
          <Text style={styles.title}>أخطاء هذا الاختبار</Text>
        </View>
        <Text style={styles.note} numberOfLines={1}>أضيفت إلى أخطائك</Text>
      </View>

      {mistakes.map(m => (
        <MistakeRow
          key={m.index}
          mistake={m}
          surahName={quranData?.getSurahName(m.surahNumber) ?? ''}
          text={quranData?.getVerseText(m.surahNumber, m.verseNumber)}
          onTag={() => setEditing({ index: m.index, type: m.type, similarWith: null })}
          onMeaning={() => navigation.navigate('Meaning', { key: m.key })}
        />
      ))}

      <TouchableOpacity
        style={styles.retry}
        onPress={() => navigation.navigate('Review', { keys, mode: 'retry' })}
        activeOpacity={0.85}
      >
        <Icon name="refresh" size={wp(16)} color={colors.goldButton} />
        <Text style={styles.retryText}>
          {keys.length === 1 ? 'أعد هذه الآية الآن' : `أعد هذه الآيات (${keys.length}) الآن`}
        </Text>
      </TouchableOpacity>

      <MistakeSheet
        visible={!!editing}
        selectedType={editing?.type ?? null}
        onSelectType={(type) => setEditing(e => (e ? { ...e, type } : e))}
        similar={similar?.options.length ? {
          options: similar.options,
          value: editing?.similarWith ?? null,
          onSelect: (key) => setEditing(e => (e ? { ...e, similarWith: key } : e)),
        } : null}
        primaryLabel="حفظ"
        onPrimary={saveType}
        secondaryLabel="إلغاء"
        onSecondary={() => setEditing(null)}
        onClose={() => setEditing(null)}
      />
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
    gap: wp(8),
  },
  header: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  // Le titre prend toute la place restante (flex: 1) : Android mesure mal la largeur du
  // gras de Readex Pro et coupait le dernier mot quand le titre gardait sa largeur propre.
  titleRow: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  diamond: { width: wp(7), height: wp(7), backgroundColor: colors.secondary, transform: [{ rotate: '45deg' }] },
  title: { flex: 1, textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textPrimary },
  note: { flexShrink: 0, textAlign: 'left', fontFamily: fonts.ui, fontSize: fp(11), color: colors.slogan },

  row: {
    backgroundColor: colors.bgLight,
    borderRadius: wp(14),
    paddingVertical: wp(8),
    paddingHorizontal: wp(12),
    gap: wp(2),
  },
  rowHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  ref: { flex: 1, textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(13), color: colors.textPrimary },
  // Étiquettes compactes : sans la marge interne de police d'Android.
  typeChip: { backgroundColor: '#FBE9E7', borderRadius: wp(6), paddingVertical: wp(1), paddingHorizontal: wp(7) },
  typeText: { fontFamily: fonts.uiMedium, fontSize: fp(10), lineHeight: fp(16), includeFontPadding: false, color: '#9C2F2F' },
  addChip: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.secondary,
    borderRadius: wp(6),
    paddingVertical: wp(0.5),
    paddingHorizontal: wp(7),
  },
  addText: { fontFamily: fonts.uiMedium, fontSize: fp(10), lineHeight: fp(16), includeFontPadding: false, color: colors.slogan },
  verse: {
    textAlign: 'right',
    writingDirection: 'rtl',
    fontFamily: 'ScheherazadeNew_400Regular',
    fontSize: fp(17),
    lineHeight: fp(30),
    color: '#000',
  },

  retry: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(8),
    minHeight: wp(46),
    borderRadius: wp(14),
    backgroundColor: colors.primary,
  },
  retryText: { fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textLight },
});

export default SessionMistakes;
