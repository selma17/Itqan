import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import Slider from '@react-native-community/slider';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';

// Carte « حجم الخط » : curseur, aperçu d'un verset et bouton de confirmation si la valeur a changé.
const FontSizeCard = ({ steps, step, onChange, showConfirm, onConfirm, previewText }) => {
  const current = steps[step];

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.label}>حجم الخط</Text>
        <Text style={styles.value}>{current.label}</Text>
      </View>

      <View style={styles.sliderRow}>
        <Text style={styles.smallA}>أ</Text>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={steps.length - 1}
          step={1}
          value={step}
          onValueChange={(v) => onChange(Math.round(v))}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={colors.borderLight}
          thumbTintColor={colors.secondary}
          inverted
        />
        <Text style={styles.bigA}>أ</Text>
      </View>

      <View style={styles.preview}>
        <Text style={styles.previewLabel}>معاينة</Text>
        <Text style={[styles.previewVerse, { fontSize: current.size, lineHeight: current.size * 1.8 }]}>
          {previewText}
        </Text>
      </View>

      {showConfirm && (
        <TouchableOpacity style={styles.confirm} onPress={onConfirm} activeOpacity={0.85}>
          <Text style={styles.confirmText}>تأكيد الحجم</Text>
        </TouchableOpacity>
      )}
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
  header: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontFamily: fonts.uiBold, fontSize: fp(13), lineHeight: fp(22), color: colors.textPrimary },
  value: { fontFamily: fonts.uiMedium, fontSize: fp(11), lineHeight: fp(19), color: colors.slogan },
  sliderRow: { flexDirection: 'row', alignItems: 'center', gap: wp(6) },
  slider: { flex: 1, height: wp(34) },
  smallA: { fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.textSecondary, width: wp(18), textAlign: 'center' },
  bigA: { fontFamily: fonts.uiMedium, fontSize: fp(20), color: colors.textSecondary, width: wp(22), textAlign: 'center' },
  preview: {
    backgroundColor: colors.bgLight,
    borderRadius: wp(14),
    borderWidth: 1,
    borderColor: '#E3D193',
    padding: wp(12),
  },
  previewLabel: {
    fontFamily: fonts.ui,
    fontSize: fp(10),
    lineHeight: fp(17),
    color: colors.textSecondary,
    textAlign: 'right',
  },
  previewVerse: {
    color: '#000000',
    fontFamily: 'ScheherazadeNew_400Regular',
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  confirm: {
    backgroundColor: colors.primary,
    borderRadius: wp(12),
    paddingVertical: wp(10),
    alignItems: 'center',
  },
  confirmText: { fontFamily: fonts.uiBold, fontSize: fp(13), lineHeight: fp(22), color: colors.textLight },
});

export default FontSizeCard;
