import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { Text } from './AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { wp, fp } from '../../utils/responsive';

// Barre fixe en bas (fond blanc, zone de sécurité incluse) contenant le bouton.
const FormFooter = ({ onPress, disabled, disabledLabel, label = 'بدء الاختبار' }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.footer, { paddingBottom: wp(12) + insets.bottom }]}>
      <TouchableOpacity
        style={[styles.button, disabled && styles.buttonDisabled]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.85}
      >
        <Text style={styles.text} numberOfLines={1}>
          {disabled && disabledLabel ? disabledLabel : label}
        </Text>
        <Icon name="arrow-left" size={wp(18)} color={colors.goldButton} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    backgroundColor: colors.bgWhite,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingTop: wp(12),
    paddingHorizontal: wp(16),
  },
  button: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(10),
    backgroundColor: colors.primary,
    borderRadius: wp(16),
    paddingVertical: wp(12),
    paddingHorizontal: wp(18),
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  buttonDisabled: { backgroundColor: colors.textSecondary, shadowOpacity: 0, elevation: 0 },
  text: { fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textLight },
});

export default FormFooter;
