import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from './AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';

// Contrôle segmenté : options [{ value, label }], le segment choisi est en blanc.
const SegmentedControl = ({ options, value, onChange }) => (
  <View style={styles.track}>
    {options.map((option) => {
      const selected = option.value === value;
      return (
        <TouchableOpacity
          key={String(option.value)}
          style={[styles.segment, selected && styles.segmentSelected]}
          onPress={() => onChange(option.value)}
          activeOpacity={0.8}
        >
          <Text style={[styles.text, selected && styles.textSelected]} numberOfLines={1}>
            {option.label}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row-reverse',
    backgroundColor: '#EFE8D2',
    borderRadius: wp(12),
    padding: wp(3),
  },
  segment: { flex: 1, paddingVertical: wp(7), borderRadius: wp(10), alignItems: 'center' },
  segmentSelected: { backgroundColor: colors.bgWhite },
  text: { fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.textSecondary },
  textSelected: { fontFamily: fonts.uiBold, color: colors.textPrimary },
});

export default SegmentedControl;
