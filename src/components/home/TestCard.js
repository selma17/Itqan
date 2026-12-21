import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

// « اختبر حفظك » : accès aux tests depuis l'accueil.
const TestCard = ({ onPress }) => (
  <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
    <View style={styles.iconBox}>
      <Icon name="list-checks" size={wp(24)} color={colors.goldButton} />
    </View>
    <View style={styles.texts}>
      <Text style={styles.title}>اختبر حفظك</Text>
      <Text style={styles.sub}>سورة، حزب، صفحات أو اختبار خاص</Text>
    </View>
    <Icon name="chevron-left" size={wp(22)} color={colors.primary} strokeWidth={2.2} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(12),
    // Fond doré pour la distinguer des cartes blanches : c'est l'action principale de l'app.
    backgroundColor: '#F3E3AE',
    borderRadius: wp(18),
    borderWidth: 1.5,
    borderColor: '#D9BE6A',
    paddingVertical: wp(12),
    paddingHorizontal: wp(14),
  },
  iconBox: { width: wp(46), height: wp(46), borderRadius: wp(14), backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  texts: { flex: 1 },
  title: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(18), color: colors.textPrimary },
  sub: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(13), color: '#5E5223' },
});

export default TestCard;
