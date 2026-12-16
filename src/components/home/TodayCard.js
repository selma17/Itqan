import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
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
  return (
    <View style={styles.card}>
      <TodaySky kind={skyKind()} />

      <Text style={styles.label}>مراجعة اليوم</Text>

      {total > 0 ? (
        <>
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
            {mistakesDue > 0 && similarDue > 0 ? <Text style={styles.detail}>·</Text> : null}
            {similarDue > 0 ? (
              <TouchableOpacity onPress={onSimilar} hitSlop={8} activeOpacity={0.7}>
                <Text style={styles.detail}>
                  {similarDue === 1 ? 'مجموعة متشابهات' : `${similarDue} مجموعات متشابهات`}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </>
      ) : (
        <Text style={styles.done}>لا شيء للمراجعة اليوم، أحسنت</Text>
      )}

      <View style={[styles.bar, total === 0 && styles.barCompact]}>
        {total > 0 ? (
          <TouchableOpacity style={styles.button} onPress={onStart} activeOpacity={0.85}>
            <Text style={styles.buttonText} numberOfLines={1}>ابدأ مراجعة اليوم</Text>
          </TouchableOpacity>
        ) : null}
        <View style={styles.streak}>
          <Icon name="flame" size={wp(15)} color={FLAME} fill={FLAME} strokeWidth={1.5} />
          <Text style={styles.streakText} numberOfLines={1}>
            {streak === 0 ? 'ابدأ سلسلتك اليوم' : streak === 1 ? 'يوم واحد' : `${streak} أيام متتالية`}
          </Text>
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
  label: { textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(15), color: colors.goldButton },
  totalRow: { flexDirection: 'row-reverse', alignItems: 'baseline', gap: wp(8), marginTop: wp(2) },
  total: { fontFamily: fonts.uiBold, fontSize: fp(44), lineHeight: fp(56), color: colors.textLight },
  totalLabel: { fontFamily: fonts.uiMedium, fontSize: fp(16), color: colors.textLight },
  // maxWidth laisse la mosquée visible ; alignSelf colle le bloc à droite (sinon il part à gauche).
  details: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: wp(6), maxWidth: '62%', alignSelf: 'flex-end' },
  detail: { fontFamily: fonts.ui, fontSize: fp(13), lineHeight: fp(22), color: '#E4EEE7' },
  done: {
    textAlign: 'right',
    fontFamily: fonts.uiMedium,
    fontSize: fp(16),
    lineHeight: fp(28),
    color: colors.textLight,
    marginTop: wp(10),
    maxWidth: '62%',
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
  // Rien à réviser : seule la série reste, en pastille plutôt qu'en grande barre vide.
  barCompact: { minHeight: 0, alignSelf: 'flex-start', paddingHorizontal: wp(14) },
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
  streak: { flexGrow: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: wp(4) },
  streakText: { fontFamily: fonts.ui, fontSize: fp(13), color: colors.textLight },
});

export default TodayCard;
