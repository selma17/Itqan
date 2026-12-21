import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';

// Section des réglages : titre à losange doré + contenu (cartes).
const SettingsSection = ({ title, children }) => (
  <View style={styles.section}>
    <View style={styles.titleRow}>
      <View style={styles.diamond} />
      <Text style={styles.title}>{title}</Text>
    </View>
    {children}
  </View>
);

const styles = StyleSheet.create({
  section: { gap: wp(8) },
  titleRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  diamond: {
    width: wp(7),
    height: wp(7),
    backgroundColor: colors.secondary,
    transform: [{ rotate: '45deg' }],
  },
  title: {
    fontFamily: fonts.uiBold,
    fontSize: fp(13),
    lineHeight: fp(22),
    color: colors.slogan,
    textAlign: 'right',
  },
});

export default SettingsSection;
