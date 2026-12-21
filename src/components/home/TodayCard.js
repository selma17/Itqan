import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';
import { Icon } from '../../icones';
import TodaySky, { skyKind } from './TodaySky';

const FLAME = '#F0A04B';

// « مراجعة اليوم » de l'accueil, sur un ciel qui suit l'heure (TodaySky) :
// total à réviser, détail أخطاؤك / المتشابهات (chacun ouvre sa section),
// et une barre en verre avec le bouton qui lance la première révision en attente.
const TodayCard = ({ mistakesDue, similarDue, streak, onMistakes, onSimilar, onStart }) => {
  const total = mistakesDue + similarDue;
  const streakText = streak === 0 ? 'ابدأ سلسلتك' : streak === 1 ? 'يوم واحد' : `${streak} أيام متتالية`;

  // Rien à réviser : carte basse, à la taille de son contenu (titre + série, puis le message).
  if (total === 0) {
    return (
      <View style={[styles.card, styles.cardCompact]}>
        <TodaySky kind={skyKind()} compact />
        <View style={styles.header}>
          <Text style={styles.label}>مراجعة اليوم</Text>
          <View style={styles.pill}>
            <Icon name="flame" size={wp(14)} color={FLAME} fill={FLAME} strokeWidth={1.5} />
            <Text style={styles.pillText} numberOfLines={1}>{streakText}</Text>
          </View>
        </View>
        <Text style={styles.done}>لا شيء للمراجعة اليوم، أحسنت</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <TodaySky kind={skyKind()} />

      <Text style={styles.label}>مراجعة اليوم</Text>

      <View style={styles.totalRow}>
        <Text style={styles.total}>{total}</Text>
        <Text style={styles.totalLabel}>{total === 1 ? 'موضع للمراجعة' : 'مواضع للمراجعة'}</Text>
      </View>
      <View style={styles.details}>
        {mistakesDue > 0 ? (
          <TouchableOpacity onPress={onMistakes} hitSlop={8} activeOpacity={0.7}>
            <Text style={styles.detail}>{`${mistakesDue} من أخطائك`}</Text>
          </TouchableOpacity>
        ) : null}
        {similarDue > 0 ? (
          <TouchableOpacity onPress={onSimilar} hitSlop={8} activeOpacity={0.7}>
            <Text style={styles.detail}>
              {similarDue === 1 ? 'مجموعة متشابهات' : `${similarDue} مجموعات متشابهات`}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.bar}>
        <TouchableOpacity style={styles.button} onPress={onStart} activeOpacity={0.85}>
          <Text style={styles.buttonText} numberOfLines={1}>ابدأ مراجعة اليوم</Text>
        </TouchableOpacity>
        <View style={styles.streak}>
          <Icon name="flame" size={wp(15)} color={FLAME} fill={FLAME} strokeWidth={1.5} />
          <Text style={styles.streakText} numberOfLines={1}>{streakText}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    minHeight: wp(214),
    borderRadius: wp(22),
    overflow: 'hidden',
    backgroundColor: colors.primaryDark,
    paddingHorizontal: wp(16),
    paddingTop: wp(14),
    paddingBottom: wp(12),
  },
  cardCompact: { minHeight: 0, paddingBottom: wp(14), gap: wp(6) },
  header: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  pill: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(4), backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: wp(10), paddingHorizontal: wp(10), paddingVertical: wp(2) },
  pillText: { fontFamily: fonts.ui, fontSize: fp(12), color: colors.textLight },
  label: { textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(15), color: colors.goldButton },
  totalRow: { flexDirection: 'row-reverse', alignItems: 'baseline', gap: wp(8), marginTop: wp(2) },
  total: { fontFamily: fonts.uiBold, fontSize: fp(44), lineHeight: fp(56), color: colors.textLight },
  totalLabel: { fontFamily: fonts.uiMedium, fontSize: fp(16), color: colors.textLight },
  // maxWidth laisse la mosquée visible ; alignSelf colle le bloc à droite (sinon il part à gauche).
  // Une ligne par type, serrées l'une contre l'autre.
  details: { alignItems: 'flex-end', maxWidth: '62%', alignSelf: 'flex-end' },
  detail: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(13), lineHeight: fp(19), color: '#E4EEE7' },
  done: {
    textAlign: 'right',
    fontFamily: fonts.uiMedium,
    fontSize: fp(16),
    lineHeight: fp(28),
    color: colors.textLight,
    maxWidth: '75%',
    alignSelf: 'flex-end',
  },
  bar: {
    marginTop: 'auto',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(8),
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: wp(16),
    padding: wp(6),
    minHeight: wp(56),
  },
  button: {
    flexBasis: '58%',
    minHeight: wp(44),
    borderRadius: wp(12),
    backgroundColor: colors.goldButton,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(6),
  },
  buttonText: { fontFamily: fonts.uiBold, fontSize: fp(16), color: colors.textPrimary },
  streak: { flexGrow: 1, flexShrink: 1, minWidth: 0, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: wp(4) },
  streakText: { flexShrink: 1, fontFamily: fonts.ui, fontSize: fp(13), color: colors.textLight },
});

export default TodayCard;
