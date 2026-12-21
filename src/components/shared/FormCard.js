import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from './AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';

// Carte blanche du formulaire redessiné, avec titre optionnel.
const FormCard = ({ title, children, style }) => (
  <View style={[styles.card, style]}>
    {title ? <Text style={styles.title}>{title}</Text> : null}
    {children}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgWhite,
    borderRadius: wp(18),
    padding: wp(12),
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  title: {
    fontFamily: fonts.uiBold,
    fontSize: fp(12),
    color: colors.textPrimary,
    textAlign: 'right',
    marginBottom: wp(8),
  },
});

export default FormCard;
