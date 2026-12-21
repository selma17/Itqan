import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

// Ligne de choix de riwaya : icône + libellé à droite, valeur en pastille et chevron à gauche.
const RiwayaRow = ({ icon, label, value, onPress, last }) => (
  <TouchableOpacity
    style={[styles.row, !last && styles.rowDivider]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={styles.iconBox}>
      <Icon name={icon} size={wp(18)} color={colors.primary} />
    </View>
    <Text style={styles.label} numberOfLines={1}>{label}</Text>
    {value ? (
      <View style={styles.pill}>
        <Text style={styles.pillText}>{value}</Text>
      </View>
    ) : null}
    <Icon name="chevron-left" size={wp(16)} color={colors.textSecondary} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(10),
    paddingVertical: wp(10),
    paddingHorizontal: wp(12),
  },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  iconBox: {
    width: wp(36),
    height: wp(36),
    borderRadius: wp(11),
    backgroundColor: '#EFE8D2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flex: 1,
    fontFamily: fonts.uiBold,
    fontSize: fp(13),
    lineHeight: fp(22),
    color: colors.textPrimary,
    textAlign: 'right',
  },
  pill: {
    backgroundColor: '#F3EAC9',
    borderRadius: wp(10),
    paddingVertical: wp(2),
    paddingHorizontal: wp(10),
  },
  pillText: { fontFamily: fonts.uiMedium, fontSize: fp(11), lineHeight: fp(19), color: colors.slogan },
});

export default RiwayaRow;
