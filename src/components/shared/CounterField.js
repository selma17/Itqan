import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text, TextInput } from './AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';
import FormCard from './FormCard';

// Champ numérique avec boutons -/+ ; `value` reste une chaîne ('' = non défini).
const CounterField = ({
  title,
  value,
  onChange,
  unit,
  placeholder = 'غير محدد',
  startValue = 3,
  onFocus,
}) => {
  const current = parseInt(value, 10) || 0;
  // Champ vide : le premier appui, sur + comme sur -, met la valeur de départ.
  const decrease = () => {
    if (current === 0) onChange(String(startValue));
    else onChange(current > 1 ? String(current - 1) : '');
  };
  const increase = () => onChange(String(current > 0 ? current + 1 : startValue));

  return (
    <FormCard title={title}>
      <View style={styles.row}>
        <TouchableOpacity style={styles.stepper} onPress={increase} activeOpacity={0.7}>
          <Text style={styles.stepperText}>+</Text>
        </TouchableOpacity>
        <View style={styles.field}>
          <TextInput
            style={[styles.input, !!value && styles.inputFilled]}
            keyboardType="numeric"
            value={value}
            onChangeText={(t) => onChange(t.replace(/[^0-9]/g, ''))}
            onFocus={onFocus}
            placeholder={placeholder}
            placeholderTextColor={colors.textSecondary}
            textAlign="center"
          />
          {!!value && !!unit && <Text style={styles.unit}>{unit}</Text>}
        </View>
        <TouchableOpacity style={styles.stepper} onPress={decrease} activeOpacity={0.7}>
          <Text style={styles.stepperText}>-</Text>
        </TouchableOpacity>
      </View>
    </FormCard>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: wp(10) },
  stepper: {
    width: wp(34),
    height: wp(34),
    borderRadius: wp(11),
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.bgLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperText: { fontFamily: fonts.uiMedium, fontSize: fp(18), color: colors.primary, lineHeight: fp(22) },
  field: {
    flex: 1,
    height: wp(34),
    borderRadius: wp(11),
    backgroundColor: colors.bgLight,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(4),
  },
  input: {
    padding: 0,
    minWidth: wp(60),
    fontFamily: fonts.ui,
    fontSize: fp(12),
    color: colors.textSecondary,
  },
  inputFilled: { minWidth: 0, fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.primary },
  unit: { fontFamily: fonts.ui, fontSize: fp(12), color: colors.textSecondary },
});

export default CounterField;
