import React from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import { QURAN_FONT } from './palette';
import { wp } from '../../utils/responsive';

// paddingHorizontal : Android coupe sinon le premier ou le dernier glyphe (و، ﴿…).
// Texte d'une آية, mots qui la distinguent surlignés de sa couleur.
// words : [{ t, diff }] ; color : { fg, bg }
const VerseDiff = ({ words, color, fontSize, numberOfLines }) => (
  <Text
    style={[styles.text, { fontSize, lineHeight: Math.round(fontSize * 1.9) }]}
    numberOfLines={numberOfLines}
  >
    {words.map((w, i) => (
      <Text key={i} style={w.diff ? { color: color.fg, backgroundColor: color.bg } : null}>
        {w.t}{i < words.length - 1 ? ' ' : ''}
      </Text>
    ))}
  </Text>
);

const styles = StyleSheet.create({
  text: { fontFamily: QURAN_FONT, paddingHorizontal: wp(4), color: '#000', textAlign: 'right', writingDirection: 'rtl' },
});

export default VerseDiff;
