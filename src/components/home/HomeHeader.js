import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/colors';
import fonts from '../../styles/typography';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';
import { wp, fp } from '../../utils/responsive';

// Icône « i » pleine : disque vert avec un « i » italique à empattements, en blanc.
const InfoIcon = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="12" r="12" fill={colors.primary} />
    <SvgText
      x="12.5"
      y="18.2"
      fontSize="19"
      fontWeight="bold"
      fontStyle="italic"
      fontFamily="serif"
      fill="#FFFFFF"
      textAnchor="middle"
    >
      i
    </SvgText>
  </Svg>
);

const HomeHeader = ({ onInfoPress }) => (
  <View style={styles.row}>
    <View style={styles.brand}>
      <View style={styles.brandText}>
        <Text style={styles.title}>إتقان</Text>
        <Text style={styles.subtitle}>دليلك في حفظ القرآن وتدبّره</Text>
      </View>
    </View>

    <TouchableOpacity style={styles.infoButton} onPress={onInfoPress} activeOpacity={0.7} hitSlop={10}>
      <InfoIcon size={wp(24)} />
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
  infoButton: { alignItems: 'center', justifyContent: 'center' },
});

export default HomeHeader;
