import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from './AppText';
import Svg, { Defs, Pattern, Path, Rect, Circle, LinearGradient, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

const GOLD = colors.secondary;
const TILE = 72;
const HALF_SIDE = TILE * 0.3;

// Étoile à 8 branches (deux carrés superposés) centrée en (cx, cy).
const star = (cx, cy, a) => {
  const sq = (rot) => {
    const pts = [0, 1, 2, 3].map((n) => {
      const ang = (Math.PI / 2) * n + rot + Math.PI / 4;
      return `${(cx + a * Math.SQRT2 * Math.cos(ang)).toFixed(1)} ${(cy + a * Math.SQRT2 * Math.sin(ang)).toFixed(1)}`;
    });
    return `M${pts.join('L')}Z`;
  };
  return sq(0) + sq(Math.PI / 4);
};

const CORNERS = [[0, 0], [TILE, 0], [0, TILE], [TILE, TILE]];
const MID = TILE / 2;

// Étoiles principales (centre + coins) et étoile intérieure plus petite pour le détail.
const OUTER_PATH = [[MID, MID], ...CORNERS].map(([x, y]) => star(x, y, HALF_SIDE)).join('');
const INNER_PATH = star(MID, MID, HALF_SIDE * 0.5) + CORNERS.map(([x, y]) => star(x, y, HALF_SIDE * 0.5)).join('');

// Motif géométrique islamique (étoiles à 8 branches entrelacées) qui s'estompe vers la droite.
const PatternBackground = ({ width, height }) => {
  if (!width || !height) return null;
  return (
    <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
      <Defs>
        <Pattern id="geometry" width={TILE} height={TILE} patternUnits="userSpaceOnUse">
          <Path d={OUTER_PATH} fill="none" stroke="#ffffff" strokeOpacity={0.16} strokeWidth="1" />
          <Path d={INNER_PATH} fill="none" stroke={GOLD} strokeOpacity={0.22} strokeWidth="0.8" />
          <Circle cx={MID} cy={MID} r={HALF_SIDE * 0.22} fill={GOLD} fillOpacity={0.2} />
        </Pattern>
        <LinearGradient id="fade" x1="1" y1="0" x2="0" y2="0.35">
          <Stop offset="0" stopColor={colors.primary} stopOpacity="0" />
          <Stop offset="0.55" stopColor={colors.primary} stopOpacity="0.75" />
          <Stop offset="1" stopColor={colors.primary} stopOpacity="1" />
        </LinearGradient>
      </Defs>
      <Rect width={width} height={height} fill="url(#geometry)" />
      <Rect width={width} height={height} fill="url(#fade)" />
    </Svg>
  );
};

// extraBottom : hauteur ajoutée sous le titre (l'écran peut y faire déborder une carte).
// rightSlot : élément posé à droite du titre ; children : contenu sous le titre (ex. barre de progression).
const FormHeader = ({ title, subtitle, onBack, backIcon = 'arrow-left', extraBottom = 0, rightSlot, children }) => {
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState({ width: 0, height: 0 });

  return (
    <View
      style={[styles.header, { paddingTop: insets.top + wp(16), paddingBottom: wp(26) + extraBottom }]}
      onLayout={(e) => setSize(e.nativeEvent.layout)}
    >
      <PatternBackground width={size.width} height={size.height} />
      <View style={styles.row}>
        <TouchableOpacity style={styles.backButton} onPress={onBack} activeOpacity={0.7}>
          <Icon name={backIcon} size={wp(18)} color={colors.textLight} />
        </TouchableOpacity>
        <View style={[styles.texts, rightSlot && styles.textsWithRight]}>
          <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
            {title}
          </Text>
          {subtitle ? <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text> : null}
        </View>
        {rightSlot ? <View style={styles.rightSlot}>{rightSlot}</View> : null}
      </View>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.primary,
    paddingBottom: wp(26),
    paddingHorizontal: wp(16),
    borderBottomLeftRadius: wp(24),
    borderBottomRightRadius: wp(24),
    overflow: 'hidden',
  },
  row: { alignItems: 'center', justifyContent: 'center', minHeight: wp(52) },
  backButton: {
    width: wp(36),
    height: wp(36),
    borderRadius: wp(12),
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    left: 0,
  },
  texts: { alignSelf: 'stretch', alignItems: 'center', paddingHorizontal: wp(52) },
  textsWithRight: { paddingHorizontal: wp(64) },
  rightSlot: { position: 'absolute', right: 0 },
  title: {
    fontFamily: fonts.uiBold,
    alignSelf: 'stretch',
    fontSize: fp(22),
    lineHeight: fp(36),
    color: colors.textLight,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fonts.ui,
    alignSelf: 'stretch',
    textAlign: 'center',
    fontSize: fp(11),
    lineHeight: fp(18),
    color: colors.goldButton,
    marginTop: wp(2),
  },
});

export default FormHeader;
