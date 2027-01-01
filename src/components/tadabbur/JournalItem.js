import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';
import { QURAN_FONT } from '../mutashabihat/palette';
import { diffDays, toDayKey } from '../../utils/dates';

const KINDS = {
  note: { label: 'خاطرة', fg: '#1E5E47', bg: '#DCEFE5' },
  act: { label: 'عمل', fg: '#1D4F8C', bg: '#DFEAF8' },
  seen: { label: 'تأمّلت', fg: '#7A6A3A', bg: '#FFF8E1' },
};

const dateText = (at) => {
  const date = new Date(at);
  const days = diffDays(toDayKey(date), toDayKey());
  if (days <= 0) return 'اليوم';
  if (days === 1) return 'أمس';
  const year = date.getFullYear() === new Date().getFullYear() ? '' : `/${date.getFullYear()}`;
  return `${date.getDate()}/${date.getMonth() + 1}${year}`;
};

// Une entrée de تدبّراتي. verse : texte de la آية (absent sur l'écran تدبّر القرآن) ;
// text : خاطرة ou action.
const JournalItem = ({ type, at, refText, verse, text, onPress, style }) => {
  const kind = KINDS[type];
  return (
    <TouchableOpacity style={[styles.item, style]} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <Text style={styles.ref} numberOfLines={1}>{refText}</Text>
        <View style={[styles.chip, { backgroundColor: kind.bg }]}>
          <Text style={[styles.chipText, { color: kind.fg }]}>{kind.label}</Text>
        </View>
        <Text style={styles.date}>{dateText(at)}</Text>
      </View>
      {verse ? <Text style={styles.verse} numberOfLines={2}>{verse}</Text> : null}
      {text ? <Text style={styles.text} numberOfLines={verse ? undefined : 2}>{text}</Text> : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  item: { paddingVertical: wp(9), paddingHorizontal: wp(12), gap: wp(4) },
  header: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  ref: { flexShrink: 1, fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textPrimary },
  chip: { borderRadius: wp(7), paddingHorizontal: wp(8), paddingVertical: wp(1) },
  chipText: { fontFamily: fonts.uiMedium, fontSize: fp(12), lineHeight: fp(20), includeFontPadding: false },
  date: { marginRight: 'auto', fontFamily: fonts.ui, fontSize: fp(12), color: colors.textSecondary },
  verse: {
    fontFamily: QURAN_FONT,
    paddingHorizontal: wp(4),
    fontSize: fp(19),
    lineHeight: fp(34),
    color: '#000',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  text: { textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.ui, fontSize: fp(15), lineHeight: fp(26), color: colors.textPrimary },
});

export default JournalItem;
