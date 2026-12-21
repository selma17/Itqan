import React from 'react';
import { View, TouchableOpacity, Modal, Pressable, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

const GOLD_BORDER = '#E3D193';

// Fenêtre de confirmation. actions : [{ label, variant: 'primary'|'secondary'|'success'|'error', onPress }]
// icon : nom d'icône du jeu partagé (par défaut « help »). Deux actions sont côte à côte, davantage s'empilent.
const ChoiceModal = ({ visible, title, message, actions, onRequestClose, icon = 'help' }) => (
  <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onRequestClose}>
    <Pressable style={styles.overlay} onPress={onRequestClose}>
      <Pressable style={styles.card}>
        <View style={styles.iconCircle}>
          <Icon name={icon} size={wp(26)} color={colors.primary} />
        </View>
        <Text style={styles.title}>{title}</Text>
        {message ? <Text style={styles.message}>{message}</Text> : null}

        <View style={[styles.buttons, actions.length > 2 && styles.buttonsColumn]}>
          {actions.map((action) => {
            const variant = action.variant || 'primary';
            return (
              <TouchableOpacity
                key={action.label}
                style={[styles.button, actions.length <= 2 && styles.buttonFlex, styles[variant]]}
                onPress={action.onPress}
                activeOpacity={0.85}
              >
                <Text style={[styles.buttonText, styles[`${variant}Text`]]}>{action.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </Pressable>
    </Pressable>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: wp(24),
  },
  card: {
    width: '100%',
    maxWidth: wp(340),
    backgroundColor: colors.bgWhite,
    borderRadius: wp(24),
    borderWidth: 1.5,
    borderColor: GOLD_BORDER,
    paddingHorizontal: wp(20),
    paddingBottom: wp(20),
    paddingTop: wp(26),
    alignItems: 'center',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
  },
  iconCircle: {
    width: wp(56),
    height: wp(56),
    borderRadius: wp(28),
    backgroundColor: '#F3EAC9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: wp(12),
  },
  title: {
    fontFamily: fonts.uiBold,
    fontSize: fp(17),
    lineHeight: fp(28),
    color: colors.textPrimary,
    textAlign: 'center',
  },
  message: {
    fontFamily: fonts.ui,
    fontSize: fp(13),
    lineHeight: fp(22),
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: wp(4),
  },
  buttons: { flexDirection: 'row-reverse', gap: wp(10), alignSelf: 'stretch', marginTop: wp(18) },
  buttonsColumn: { flexDirection: 'column' },
  button: {
    paddingVertical: wp(11),
    borderRadius: wp(14),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  buttonFlex: { flex: 1 },
  buttonText: { fontFamily: fonts.uiBold, fontSize: fp(14), lineHeight: fp(22) },

  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  primaryText: { color: colors.textLight },
  success: { backgroundColor: colors.primary, borderColor: colors.primary },
  successText: { color: colors.textLight },
  secondary: { backgroundColor: colors.bgWhite, borderColor: colors.borderLight },
  secondaryText: { color: colors.primary },
  error: { backgroundColor: colors.bgWhite, borderColor: colors.error },
  errorText: { color: colors.error },
});

export default ChoiceModal;
