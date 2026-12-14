import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect, Path, Circle } from 'react-native-svg';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

const CARD_BG = colors.primary;
const ACCENT = colors.secondary;

// Étoile à 8 branches (deux carrés superposés, motif du rub el hizb) centrée en (cx, cy).
const star = (cx, cy, r) => {
  const a = r;
  const sq = (rot) => {
    const pts = [0, 1, 2, 3].map((n) => {
      const ang = (Math.PI / 2) * n + rot + Math.PI / 4;
      return `${(cx + a * Math.SQRT2 * Math.cos(ang)).toFixed(1)} ${(cy + a * Math.SQRT2 * Math.sin(ang)).toFixed(1)}`;
    });
    return `M${pts.join('L')}Z`;
  };
  return sq(0) + sq(Math.PI / 4);
};

// Fond doux : halo lumineux + grandes étoiles très estompées sur l'angle gauche.
const SoftBackground = ({ width, height }) => {
  if (!width || !height) return null;
  const cx = width * 0.1;
  const cy = height * 0.55;
  return (
    <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
      <Defs>
        <RadialGradient id="glow" cx={cx} cy={cy} r={width * 0.75} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#ffffff" stopOpacity="0.14" />
          <Stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width={width} height={height} fill="url(#glow)" />
      {[0.34, 0.55, 0.78].map((k, n) => (
        <Path
          key={k}
          d={star(cx, cy, height * k)}
          fill="none"
          stroke="#ffffff"
          strokeOpacity={0.13 - n * 0.03}
          strokeWidth="1"
        />
      ))}
      <Circle cx={cx} cy={cy} r={height * 0.95} fill="none" stroke="#ffffff" strokeOpacity={0.05} strokeWidth="1" />
    </Svg>
  );
};

const HeroCard = ({ onPress }) => {
  const [size, setSize] = useState({ width: 0, height: 0 });

  return (
  <TouchableOpacity
    style={styles.card}
    onPress={onPress}
    activeOpacity={0.9}
    onLayout={(e) => setSize(e.nativeEvent.layout)}
  >
    <SoftBackground width={size.width} height={size.height} />

    <View style={styles.topRow}>
      <View style={styles.label}>
        <View style={styles.labelDot} />
        <Text style={styles.labelText}>الاختبارات</Text>
      </View>
    </View>

    <Text style={styles.title}>اختبر حفظك{'\n'}آية بآية</Text>

    <View style={styles.button}>
      <Icon name="arrow-left" size={wp(17)} color={colors.primaryDark} strokeWidth={2.2} />
      <Text style={styles.buttonText}>ابدأ اختبارك</Text>
    </View>
  </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: CARD_BG,
    borderRadius: wp(24),
    padding: wp(14),
    overflow: 'hidden',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 8,
  },
  topRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  label: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(6) },
  labelDot: {
    width: wp(6),
    height: wp(6),
    backgroundColor: ACCENT,
    transform: [{ rotate: '45deg' }],
  },
  labelText: { fontFamily: fonts.uiMedium, fontSize: fp(12), color: ACCENT },
  title: {
    fontFamily: fonts.uiBold,
    fontSize: fp(22),
    lineHeight: fp(34),
    color: colors.textLight,
    textAlign: 'right',
    marginTop: wp(8),
    marginBottom: wp(12),
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.goldButton,
    borderRadius: wp(12),
    paddingVertical: wp(9),
    paddingHorizontal: wp(16),
  },
  buttonText: { fontFamily: fonts.uiSemiBold, fontSize: fp(14), color: colors.primaryDark },
});

export default HeroCard;
