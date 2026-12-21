import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

const Counter = ({ icon, color, tint, label, value }) => (
  <View style={styles.card}>
    <View style={[styles.iconBox, { backgroundColor: tint }]}>
      <Icon name={icon} size={wp(16)} color={color} strokeWidth={2.4} />
    </View>
    <View style={styles.texts}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color }]}>{value}</Text>
    </View>
  </View>
);

// Deux compteurs : bonnes réponses (à droite) et erreurs (à gauche).
const ScoreBar = ({ correct, wrong }) => (
  <View style={styles.row}>
    <Counter icon="check" color={colors.primary} tint="#E1EEE5" label="صحيح" value={correct} />
    <Counter icon="close" color={colors.error} tint="#F7E1E1" label="خطأ" value={wrong} />
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row-reverse', gap: wp(10) },
  card: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(10),
    backgroundColor: colors.bgWhite,
    borderRadius: wp(16),
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingVertical: wp(8),
    paddingHorizontal: wp(12),
  },
  iconBox: {
    width: wp(30),
    height: wp(30),
    borderRadius: wp(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { alignItems: 'flex-end' },
  label: { fontFamily: fonts.ui, fontSize: fp(10), color: colors.textSecondary },
  value: { fontFamily: fonts.uiBold, fontSize: fp(18), lineHeight: fp(24) },
});

export default ScoreBar;
