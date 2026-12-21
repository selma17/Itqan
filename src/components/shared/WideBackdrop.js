import React, { memo } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { Text } from './AppText';
import fonts from '../../styles/typography';
import { CONTENT_MAX_WIDTH } from '../../utils/responsive';

// Fond des grands écrans (tablette, pliable ouvert, paysage) : lettres et mots
// en خط عربي (Amiri), très transparents, dans les marges de part et d'autre de la
// colonne de contenu, avec un fin liseré doré le long de la colonne.
// Rien n'est affiché quand les marges sont trop étroites (téléphones).
const GREEN = '#245A3A';
const GOLD = '#D4AD3F';
const MIN_MARGIN = 56;

// x : position dans la marge (0 = bord de l'écran, 1 = bord de la colonne) ; y : 0 à 1 de la hauteur.
// size : taille pour une marge de 140 ; o : opacité ; r : rotation en degrés.
const LEFT = [
  { t: 'ق', x: 0.05, y: 0.015, size: 120, c: GREEN, o: 0.07, r: -8 },
  { t: 'ترتيل', x: 0.5, y: 0.12, size: 40, c: GOLD, o: 0.22, r: 0 },
  { t: 'ن', x: 0.1, y: 0.165, size: 90, c: GOLD, o: 0.16, r: 6 },
  { t: 'تدبّر', x: 0.6, y: 0.25, size: 30, c: GREEN, o: 0.1, r: 0 },
  { t: 'ص', x: 0.07, y: 0.28, size: 70, c: GREEN, o: 0.08, r: -4 },
  { t: 'ع', x: 0.43, y: 0.41, size: 80, c: GOLD, o: 0.15, r: 8 },
  { t: 'حفظ', x: 0.1, y: 0.55, size: 46, c: GREEN, o: 0.08, r: 0 },
  { t: 'م', x: 0.5, y: 0.61, size: 90, c: GOLD, o: 0.14, r: -6 },
  { t: 'تلاوة', x: 0.07, y: 0.7, size: 36, c: GOLD, o: 0.2, r: 0 },
  { t: 'ه', x: 0.28, y: 0.75, size: 110, c: GREEN, o: 0.06, r: 4 },
  { t: 'ر', x: 0.5, y: 0.875, size: 60, c: GOLD, o: 0.16, r: 0 },
  { t: 'إتقان', x: 0.05, y: 0.93, size: 38, c: GREEN, o: 0.09, r: 0 },
];
const RIGHT = [
  { t: 'القرآن', x: 0.2, y: 0.015, size: 40, c: GOLD, o: 0.22, r: 0 },
  { t: 'ك', x: 0.35, y: 0.06, size: 110, c: GREEN, o: 0.07, r: 6 },
  { t: 'مصحف', x: 0.28, y: 0.195, size: 32, c: GREEN, o: 0.1, r: 0 },
  { t: 'ي', x: 0.42, y: 0.235, size: 90, c: GOLD, o: 0.15, r: -8 },
  { t: 'س', x: 0.42, y: 0.335, size: 70, c: GREEN, o: 0.08, r: 0 },
  { t: 'سورة', x: 0.25, y: 0.515, size: 44, c: GREEN, o: 0.08, r: 0 },
  { t: 'ط', x: 0.42, y: 0.56, size: 100, c: GOLD, o: 0.14, r: 6 },
  { t: 'آية', x: 0.2, y: 0.69, size: 38, c: GOLD, o: 0.22, r: 0 },
  { t: 'ح', x: 0.35, y: 0.725, size: 80, c: GREEN, o: 0.07, r: -4 },
  { t: 'تجويد', x: 0.28, y: 0.83, size: 34, c: GREEN, o: 0.1, r: 0 },
  { t: 'ل', x: 0.42, y: 0.865, size: 100, c: GOLD, o: 0.15, r: 8 },
  { t: 'هدى', x: 0.2, y: 0.96, size: 30, c: GOLD, o: 0.22, r: 0 },
];

const Side = ({ items, left, margin, height, scale }) => (
  <View style={[styles.side, { left, width: margin }]}>
    {items.map((it) => (
      <Text
        key={it.t}
        allowFontScaling={false}
        style={[styles.glyph, {
          left: it.x * margin,
          top: it.y * height,
          fontSize: it.size * scale,
          lineHeight: it.size * scale * 1.4,
          color: it.c,
          opacity: it.o,
          transform: [{ rotate: `${it.r}deg` }],
        }]}
      >
        {it.t}
      </Text>
    ))}
  </View>
);

const WideBackdrop = () => {
  const { width, height } = useWindowDimensions();
  const margin = (width - CONTENT_MAX_WIDTH) / 2;
  if (margin < MIN_MARGIN) return null;
  const scale = Math.min(Math.max(margin / 140, 0.6), 1.8);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Side items={LEFT} left={0} margin={margin} height={height} scale={scale} />
      <Side items={RIGHT} left={width - margin} margin={margin} height={height} scale={scale} />
      <View style={[styles.edge, { left: margin - 1 }]} />
      <View style={[styles.edge, { left: width - margin }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  side: { position: 'absolute', top: 0, bottom: 0, overflow: 'hidden' },
  glyph: { position: 'absolute', fontFamily: fonts.quranBold },
  edge: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(212,173,63,0.28)' },
});

export default memo(WideBackdrop);
