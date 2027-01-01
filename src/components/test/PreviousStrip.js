import React from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';
import { CREAM, GOLD_BORDER, MeaningButton, OLIVE } from '../tadabbur/ui';

// « السؤال السابق » : le test passe tout de suite à la question suivante, le sens de la آية
// à laquelle on vient de répondre se lit donc ici. previous : { key, refText, correct }.
const PreviousStrip = ({ previous }) => {
  const navigation = useNavigation();
  // Petit écran : une seule ligne, pour laisser la place à la آية posée.
  const short = useWindowDimensions().height < 700;
  const label = `السؤال السابق · ${previous.correct ? 'أصبت' : 'أخطأت'}`;
  return (
    <View style={styles.strip}>
      <View style={styles.texts}>
        {short ? null : <Text style={styles.label} numberOfLines={1}>{label}</Text>}
        <Text style={styles.ref} numberOfLines={1}>{short ? `السابق: ${previous.refText}` : previous.refText}</Text>
      </View>
      <MeaningButton onPress={() => navigation.navigate('Meaning', { key: previous.key })} />
    </View>
  );
};

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(8),
    paddingVertical: wp(5),
    paddingRight: wp(12),
    paddingLeft: wp(6),
    borderRadius: wp(14),
    borderWidth: 1.5,
    borderColor: GOLD_BORDER,
    backgroundColor: CREAM,
  },
  texts: { flex: 1 },
  label: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(12), lineHeight: fp(21), color: OLIVE },
  ref: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(15), lineHeight: fp(26), color: colors.textPrimary },
});

export default PreviousStrip;
