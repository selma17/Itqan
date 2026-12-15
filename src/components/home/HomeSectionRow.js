import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

// count : pastille (ex. آيات à réviser aujourd'hui), affichée si > 0.
const HomeSectionRow = ({ icon, title, description, soon = false, count = 0, onPress }) => (
  <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.8}>
    <View style={styles.iconBox}>
      <Icon name={icon} size={wp(18)} color={colors.textLight} strokeWidth={1.7} />
    </View>

    <View style={styles.texts}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>

    {soon ? (
      <View style={styles.soonBadge}>
        <Text style={styles.soonText}>قريباً</Text>
      </View>
    ) : null}
    {count > 0 ? (
      <View style={styles.countBadge}>
        <Text style={styles.countText}>{count}</Text>
      </View>
    ) : null}
    <Icon name="chevron-left" size={wp(16)} color={colors.textSecondary} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(10),
    backgroundColor: colors.bgWhite,
    borderRadius: wp(16),
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingVertical: wp(8),
    paddingHorizontal: wp(12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  iconBox: {
    width: wp(36),
    height: wp(36),
    borderRadius: wp(11),
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, alignItems: 'flex-end' },
  title: { fontFamily: fonts.uiSemiBold, fontSize: fp(14), color: colors.textPrimary },
  description: {
    fontFamily: fonts.ui,
    fontSize: fp(11),
    color: colors.textSecondary,
    marginTop: wp(1),
  },
  soonBadge: {
    backgroundColor: colors.secondaryLight,
    borderRadius: wp(10),
    paddingVertical: wp(2),
    paddingHorizontal: wp(8),
  },
  soonText: { fontFamily: fonts.uiMedium, fontSize: fp(10), color: '#9a7b12' },
  countBadge: {
    minWidth: wp(24),
    height: wp(24),
    borderRadius: wp(12),
    paddingHorizontal: wp(6),
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { fontFamily: fonts.uiBold, fontSize: fp(12), color: colors.textLight },
});

export default HomeSectionRow;
