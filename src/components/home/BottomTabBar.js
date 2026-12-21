import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';

// Espace à réserver en bas du contenu pour la barre flottante.
export const TAB_BAR_CLEARANCE = wp(76);

// Ordre d'affichage de gauche à droite.
const TABS = [
  { id: 'settings', label: 'الإعدادات', icon: 'sliders' },
  { id: 'home', label: 'الرئيسية', icon: 'home' },
  { id: 'quran', label: 'المصحف', icon: 'book-open' },
];

const BottomTabBar = ({ active = 'home', onTabPress }) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { bottom: Math.max(insets.bottom, wp(10)) }]}
    >
      <View style={styles.bar}>
        {TABS.map((tab) => {
          const isActive = tab.id === active;
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tab}
              onPress={() => onTabPress(tab.id)}
              activeOpacity={0.7}
            >
              {isActive ? (
                <View style={styles.activePill}>
                  <Icon name={tab.icon} size={wp(17)} color={colors.goldButton} />
                  <Text style={styles.activeLabel}>{tab.label}</Text>
                </View>
              ) : (
                <View style={styles.inactive}>
                  <Icon name={tab.icon} size={wp(19)} color={colors.textSecondary} />
                  <Text style={styles.label}>{tab.label}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: wp(20),
    right: wp(20),
    alignItems: 'center',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH - wp(40),
    backgroundColor: colors.bgWhite,
    borderRadius: wp(26),
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingVertical: wp(5),
    paddingHorizontal: wp(8),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 12,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  inactive: { alignItems: 'center', gap: wp(1), paddingVertical: wp(2) },
  label: { fontFamily: fonts.ui, fontSize: fp(10), color: colors.textSecondary },
  activePill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(6),
    backgroundColor: colors.primary,
    borderRadius: wp(18),
    paddingVertical: wp(8),
    paddingHorizontal: wp(14),
  },
  activeLabel: { fontFamily: fonts.uiSemiBold, fontSize: fp(12), color: colors.textLight },
});

export default BottomTabBar;
