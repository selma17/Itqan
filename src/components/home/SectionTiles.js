import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

// Sections de l'accueil en tuiles. tiles : [{ key, icon, title, count?, soon?, onPress }].
const SectionTiles = ({ tiles }) => (
  <View style={styles.row}>
    {tiles.map(t => (
      <TouchableOpacity key={t.key} style={styles.tile} onPress={t.onPress} activeOpacity={0.8} accessibilityLabel={t.title}>
        <View style={styles.iconBox}>
          <Icon name={t.icon} size={wp(22)} color={colors.primary} />
        </View>
        <Text style={styles.title} numberOfLines={1}>{t.title}</Text>
        {t.count > 0 ? (
          <View style={styles.badge}><Text style={styles.badgeText}>{t.count}</Text></View>
        ) : null}
        {t.soon ? (
          <View style={styles.soon}><Text style={styles.soonText}>قريباً</Text></View>
        ) : null}
      </TouchableOpacity>
    ))}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row-reverse', gap: wp(8) },
  tile: {
    flex: 1,
    minHeight: wp(104),
    backgroundColor: colors.bgWhite,
    borderRadius: wp(16),
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(6),
    paddingHorizontal: wp(4),
  },
  iconBox: { width: wp(48), height: wp(48), borderRadius: wp(14), backgroundColor: '#EEF3EF', alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textPrimary },
  badge: {
    position: 'absolute',
    top: wp(6),
    left: wp(6),
    minWidth: wp(22),
    height: wp(22),
    borderRadius: wp(11),
    paddingHorizontal: wp(5),
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontFamily: fonts.uiBold, fontSize: fp(12), color: colors.textLight },
  soon: { position: 'absolute', top: wp(6), left: wp(6), borderRadius: wp(8), paddingHorizontal: wp(6), backgroundColor: '#F3EAC9' },
  soonText: { fontFamily: fonts.uiMedium, fontSize: fp(10), color: '#6B5418' },
});

export default SectionTiles;
