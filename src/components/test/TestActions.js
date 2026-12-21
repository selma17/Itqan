import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

const NavButton = ({ label, icon, onPress, disabled, iconOnLeft }) => (
  <TouchableOpacity
    style={[styles.nav, iconOnLeft && styles.navIconLeft, disabled && styles.disabled]}
    onPress={onPress}
    disabled={disabled}
    activeOpacity={0.7}
    hitSlop={10}
  >
    <Icon name={icon} size={wp(17)} color={colors.textSecondary} />
    <Text style={styles.navText}>{label}</Text>
  </TouchableOpacity>
);

// Barre du bas : « أخطأت » / « أصبت » puis navigation entre versets et fin du test.
// onPrevious / onNext sont optionnels (l'espace reste réservé pour garder le bouton central centré).
const TestActions = ({
  onWrong,
  onCorrect,
  correctLabel,
  correctDisabled,
  onPrevious,
  onNext,
  nextDisabled,
  onQuit,
}) => {
  const insets = useSafeAreaInsets();
  // Avec un seul côté, la pastille centrale occupe l'espace libre.
  const hasBothSides = !!onPrevious && !!onNext;
  return (
    <View style={[styles.bar, { paddingBottom: wp(10) + insets.bottom }]}>
      <View style={styles.answers}>
        <TouchableOpacity style={styles.wrong} onPress={onWrong} activeOpacity={0.8}>
          <Text style={styles.wrongText}>أخطأت</Text>
          <Icon name="close" size={wp(14)} color={colors.error} strokeWidth={2.4} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.correct, correctDisabled && styles.correctDisabled]}
          onPress={onCorrect}
          disabled={correctDisabled}
          activeOpacity={0.85}
        >
          <Text style={styles.correctText} numberOfLines={1}>{correctLabel}</Text>
          <Icon name="check" size={wp(14)} color={colors.goldButton} strokeWidth={2.4} />
        </TouchableOpacity>
      </View>

      <View style={styles.navRow}>
        {onPrevious && (
          <View style={hasBothSides ? styles.sideRight : styles.sideAuto}>
            <NavButton label="السابقة" icon="chevron-right" onPress={onPrevious} />
          </View>
        )}
        <TouchableOpacity
          style={[styles.quit, !hasBothSides && styles.quitWide]}
          onPress={onQuit}
          activeOpacity={0.8}
        >
          <Text style={styles.quitText} numberOfLines={1}>إنهاء الاختبار</Text>
        </TouchableOpacity>
        {onNext && (
          <View style={hasBothSides ? styles.sideLeft : styles.sideAuto}>
            <NavButton label="التالية" icon="chevron-left" onPress={onNext} disabled={nextDisabled} iconOnLeft />
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    paddingTop: wp(6),
    paddingHorizontal: wp(16),
    gap: wp(12),
  },
  answers: { flexDirection: 'row-reverse', gap: wp(10) },
  wrong: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(6),
    paddingVertical: wp(8),
    borderRadius: wp(12),
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.bgWhite,
  },
  wrongText: { fontFamily: fonts.uiBold, fontSize: fp(13), color: colors.error },
  correct: {
    flex: 1.5,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(6),
    paddingVertical: wp(8),
    borderRadius: wp(12),
    backgroundColor: colors.primary,
  },
  correctDisabled: { backgroundColor: colors.textSecondary, opacity: 0.7 },
  correctText: { fontFamily: fonts.uiBold, fontSize: fp(13), color: colors.textLight },
  navRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(12) },
  sideAuto: {},
  sideRight: { flex: 1, alignItems: 'flex-end' },
  sideLeft: { flex: 1, alignItems: 'flex-start' },
  nav: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(4) },
  navIconLeft: { flexDirection: 'row' },
  disabled: { opacity: 0.4 },
  navText: { fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.textSecondary },
  quit: {
    backgroundColor: '#F3EAC9',
    borderRadius: wp(12),
    paddingVertical: wp(8),
    paddingHorizontal: wp(16),
  },
  quitWide: { flex: 1, alignItems: 'center' },
  quitText: { textAlign: 'center', fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.slogan },
});

export default TestActions;
