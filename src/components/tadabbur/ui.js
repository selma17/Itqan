// Petits éléments communs aux écrans du tadabbur.
import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

export const GOLD_BORDER = '#E3D193';
export const CREAM = '#FFF8E1';
export const OLIVE = '#7A6A3A';

// Noms des livres, toujours affichés sous leurs textes.
export const SOURCES = {
  tafsir: 'المختصر في تفسير القرآن الكريم · مركز تفسير للدراسات القرآنية',
  tafsirShort: 'المختصر في تفسير القرآن الكريم',
  gharib: 'الميسر في غريب القرآن الكريم',
  waqfa: 'القرآن تدبّر وعمل',
  amal: 'العمل بالآيات · القرآن تدبّر وعمل',
};

export const Button = ({ label, onPress, icon, flex = 1, secondary, done, disabled }) => (
  <TouchableOpacity
    style={[styles.button, { flex }, secondary && styles.secondary, done && styles.done, disabled && styles.disabled]}
    onPress={onPress}
    disabled={disabled}
    activeOpacity={0.85}
  >
    {icon ? <Icon name={icon} size={wp(18)} color={secondary ? colors.primary : colors.goldButton} /> : null}
    <Text style={[styles.label, secondary && styles.labelSecondary]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
      {label}
    </Text>
  </TouchableOpacity>
);

// Bouton « المعنى ». wide : pleine largeur, avec un autre libellé (أخطاؤك).
export const MeaningButton = ({ onPress, label = 'المعنى', wide }) => (
  <TouchableOpacity style={[styles.meaning, wide && styles.meaningWide]} onPress={onPress} activeOpacity={0.8} hitSlop={wide ? 0 : 4}>
    <Icon name="book-open" size={wp(wide ? 18 : 16)} color={OLIVE} />
    <Text style={[styles.meaningText, wide && styles.meaningTextWide]}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    minHeight: wp(50),
    borderRadius: wp(14),
    backgroundColor: colors.primary,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(8),
    paddingHorizontal: wp(8),
  },
  secondary: { backgroundColor: colors.bgWhite, borderWidth: 1, borderColor: GOLD_BORDER },
  done: { backgroundColor: '#1E5E47' },
  disabled: { opacity: 0.45 },
  label: { flexShrink: 1, fontFamily: fonts.uiBold, fontSize: fp(16), color: colors.textLight },
  labelSecondary: { fontFamily: fonts.uiMedium, fontSize: fp(15), color: colors.primary },

  meaning: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(6),
    minHeight: wp(38),
    paddingHorizontal: wp(11),
    borderRadius: wp(11),
    borderWidth: 1.5,
    borderColor: GOLD_BORDER,
    backgroundColor: CREAM,
  },
  meaningWide: { minHeight: wp(44), borderRadius: wp(12), marginTop: wp(4) },
  meaningText: { fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textPrimary },
  meaningTextWide: { fontSize: fp(15) },
});
