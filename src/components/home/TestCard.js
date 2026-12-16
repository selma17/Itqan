import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

// « اختبر حفظك » : accès aux tests depuis l'accueil.
const TestCard = ({ onPress }) => (
  <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
    <View style={styles.iconBox}>
      <Icon name="list-checks" size={wp(24)} color="#8A6A12" />
    </View>
    <View style={styles.texts}>
      <Text style={styles.title}>اختبر حفظك</Text>
      <Text style={styles.sub}>سورة، حزب، صفحات أو اختبار خاص</Text>
    </View>
    <Icon name="chevron-left" size={wp(22)} color={colors.primary} strokeWidth={2} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(12),
    backgroundColor: colors.bgWhite,
    borderRadius: wp(18),
    borderWidth: 1.5,
    borderColor: '#E3D193',
    paddingVertical: wp(12),
    paddingHorizontal: wp(14),
  },
  iconBox: { width: wp(46), height: wp(46), borderRadius: wp(14), backgroundColor: '#F3EAC9', alignItems: 'center', justifyContent: 'center' },
  texts: { flex: 1 },
  title: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(18), color: colors.textPrimary },
  sub: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(13), color: colors.textSecondary },
});

export default TestCard;
