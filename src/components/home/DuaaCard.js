import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

const BRACKET_OPEN = '﴿';
const BRACKET_CLOSE = '﴾';

const ActionButton = ({ icon, onPress, active = false }) => (
  <TouchableOpacity
    style={[styles.actionButton, active && styles.actionButtonActive]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <Icon
      name={icon}
      size={wp(13)}
      color={active ? colors.textLight : colors.primary}
      strokeWidth={1.9}
    />
  </TouchableOpacity>
);

const DuaaCard = ({ duaa, copied, onNext, onCopy, onShare }) => (
  <View style={styles.card}>
    <View style={styles.headerRow}>
      <View style={styles.titleWrap}>
        <View style={styles.diamond} />
        <Text style={styles.title}>دعاء اليوم</Text>
      </View>
      <TouchableOpacity style={styles.nextButton} onPress={onNext} activeOpacity={0.7}>
        <Icon name="rotate-cw" size={wp(14)} color={colors.textSecondary} />
        <Text style={styles.nextText}>دعاء جديد</Text>
      </TouchableOpacity>
    </View>

    <Text style={styles.text}>
      {BRACKET_OPEN} {duaa.text} {BRACKET_CLOSE}
    </Text>

    <View style={styles.footerRow}>
      <View style={styles.actions}>
        <ActionButton icon={copied ? 'check' : 'copy'} active={copied} onPress={onCopy} />
        <ActionButton icon="share" onPress={onShare} />
      </View>
      <Text style={styles.source}>{duaa.source}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgWhite,
    borderRadius: wp(20),
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingHorizontal: wp(14),
    paddingTop: wp(10),
    paddingBottom: wp(8),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleWrap: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(6) },
  diamond: {
    width: wp(6),
    height: wp(6),
    backgroundColor: colors.secondary,
    transform: [{ rotate: '45deg' }],
  },
  title: { fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.secondary },
  nextButton: { flexDirection: 'row', alignItems: 'center', gap: wp(5) },
  nextText: { fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.textSecondary },
  // Amiri a de hauts signes (شدّة، مدّ) : une hauteur de ligne de 2× évite de couper le haut
  // de la première ligne ; marges réduites pour ne pas laisser de blanc.
  text: {
    marginTop: wp(4),
    marginBottom: wp(2),
    paddingHorizontal: wp(4),
    fontFamily: fonts.quran,
    fontSize: fp(20),
    lineHeight: fp(40),
    color: colors.textPrimary,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actions: { flexDirection: 'row', gap: wp(4) },
  actionButton: {
    width: wp(24),
    height: wp(24),
    borderRadius: wp(8),
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  source: {
    flex: 1,
    marginLeft: wp(8),
    fontFamily: fonts.uiMedium,
    fontSize: fp(11),
    color: colors.textSecondary,
    textAlign: 'right',
  },
});

export default DuaaCard;
