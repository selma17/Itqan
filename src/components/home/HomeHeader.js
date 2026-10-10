import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../../styles/colors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

const HomeHeader = ({ onMenuPress }) => (
  <View style={styles.row}>
    <View style={styles.brand}>
      <View style={styles.brandText}>
        <Text style={styles.title}>إتقان</Text>
        <Text style={styles.subtitle}>دليلك في حفظ القرآن وتدبّره</Text>
      </View>
    </View>

    <TouchableOpacity style={styles.menuButton} onPress={onMenuPress} activeOpacity={0.7}>
      <Icon name="menu" size={wp(22)} color={colors.primary} />
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(25),
    paddingTop: wp(12),
    paddingBottom: wp(8),
  },
  brand: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(12) },
  brandText: { alignItems: 'flex-end' },
  title: {
    fontFamily: fonts.quranBold,
    fontSize: fp(28),
    color: colors.primary,
    lineHeight: fp(40),
  },
  subtitle: {
    fontFamily: fonts.ui,
    fontSize: fp(11),
    color: colors.textSecondary,
    marginTop: -wp(2),
  },
  menuButton: {
    width: wp(44),
    height: wp(44),
    borderRadius: wp(14),
    backgroundColor: colors.bgWhite,
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default HomeHeader;
