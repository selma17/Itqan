import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';
import { Icon } from '../../icones';

const FLAME = '#F0A04B';

const Counter = ({ value, label, onPress }) => (
  <TouchableOpacity style={styles.counter} onPress={onPress} activeOpacity={0.8}>
    <Text style={styles.counterValue}>{value}</Text>
    <Text style={styles.counterLabel} numberOfLines={1}>{label}</Text>
  </TouchableOpacity>
);

// « مراجعة اليوم » de l'accueil : أخطاؤك et المتشابهات dus aujourd'hui, série de jours,
// et un seul bouton qui lance la première révision en attente.
const TodayCard = ({ mistakesDue, similarDue, streak, onMistakes, onSimilar, onStart }) => {
  const total = mistakesDue + similarDue;
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.label}>مراجعة اليوم</Text>
        {streak > 0 ? (
          <View style={styles.pill}>
            <Icon name="flame" size={wp(14)} color={FLAME} fill={FLAME} strokeWidth={1.5} />
            <Text style={styles.pillText}>{streak === 1 ? 'يوم واحد' : `${streak} أيام متتالية`}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.counters}>
        <Counter value={mistakesDue} label={mistakesDue === 1 ? 'موضع من أخطائك' : 'مواضع من أخطائك'} onPress={onMistakes} />
        <Counter value={similarDue} label={similarDue === 1 ? 'مجموعة متشابهات' : 'مجموعات متشابهات'} onPress={onSimilar} />
      </View>
      {total > 0 ? (
        <TouchableOpacity style={styles.button} onPress={onStart} activeOpacity={0.85}>
          <Text style={styles.buttonText}>ابدأ مراجعة اليوم</Text>
        </TouchableOpacity>
      ) : (
        <Text style={styles.done}>لا شيء للمراجعة اليوم، أحسنت</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: colors.primary, borderRadius: wp(20), padding: wp(14), gap: wp(10) },
  header: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontFamily: fonts.uiMedium, fontSize: fp(15), color: colors.goldButton },
  pill: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(4), backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: wp(10), paddingHorizontal: wp(10), paddingVertical: wp(2) },
  pillText: { fontFamily: fonts.ui, fontSize: fp(12), color: colors.textLight },
  counters: { flexDirection: 'row-reverse', gap: wp(8) },
  counter: { flex: 1, backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: wp(14), padding: wp(12) },
  counterValue: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(28), lineHeight: fp(36), color: colors.textLight },
  counterLabel: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(13), color: '#DDE9E1' },
  button: { minHeight: wp(52), borderRadius: wp(14), backgroundColor: colors.goldButton, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: fonts.uiBold, fontSize: fp(17), color: colors.textPrimary },
  done: { textAlign: 'center', fontFamily: fonts.uiMedium, fontSize: fp(14), color: '#DDE9E1', paddingVertical: wp(4) },
});

export default TodayCard;
