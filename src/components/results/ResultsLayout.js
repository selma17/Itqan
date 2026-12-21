import React from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import FormHeader from '../shared/FormHeader';
import useHardwareBack from '../../hooks/useHardwareBack';
import WideBackdrop from '../shared/WideBackdrop';

const OVERLAP = wp(70);

// Barre d'actions du bas. primary : { label, icon, onPress } (bouton plein) ;
// secondary : { icon, onPress, label? } — carré avec icône seule, ou bouton contouré s'il a un libellé.
const ActionBar = ({ primary, secondary }) => {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.bar,
        // Carré d'icône à gauche du bouton plein ; bouton contouré à sa droite.
        { paddingBottom: wp(12) + insets.bottom, flexDirection: secondary.label ? 'row' : 'row-reverse' },
      ]}
    >
      <TouchableOpacity style={styles.primary} onPress={primary.onPress} activeOpacity={0.85}>
        <Text style={styles.primaryText} numberOfLines={1}>{primary.label}</Text>
        <Icon name={primary.icon} size={wp(16)} color={colors.goldButton} strokeWidth={2.2} />
      </TouchableOpacity>
      <TouchableOpacity
        style={secondary.label ? styles.secondaryLabeled : styles.secondarySquare}
        onPress={secondary.onPress}
        activeOpacity={0.8}
      >
        {secondary.label ? <Text style={styles.secondaryText}>{secondary.label}</Text> : null}
        <Icon name={secondary.icon} size={wp(18)} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
};

// Squelette des écrans de résultats : header, carte de synthèse qui déborde dessus,
// contenu scrollable et barre d'actions fixe en bas.
// Le retour d'Android fait comme la croix (onClose) : jamais de retour vers le test terminé.
const ResultsLayout = ({ title, subtitle, onClose, summary, primary, secondary, children }) => {
  useHardwareBack(onClose);
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <WideBackdrop />
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader
          title={title}
          subtitle={subtitle}
          onBack={onClose}
          backIcon="close"
          extraBottom={OVERLAP + wp(16)}
        />
        <ScrollView
          style={{ marginTop: -OVERLAP }}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {summary}
          {children}
        </ScrollView>
        <ActionBar primary={primary} secondary={secondary} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  content: { paddingHorizontal: wp(16), paddingBottom: wp(16), gap: wp(12) },

  bar: {
    gap: wp(10),
    backgroundColor: colors.bgWhite,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingTop: wp(12),
    paddingHorizontal: wp(16),
  },
  primary: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(8),
    backgroundColor: colors.primary,
    borderRadius: wp(14),
    paddingVertical: wp(12),
  },
  primaryText: { fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textLight },
  secondarySquare: {
    width: wp(46),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: wp(14),
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.bgWhite,
  },
  secondaryLabeled: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(6),
    paddingHorizontal: wp(16),
    borderRadius: wp(14),
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.bgWhite,
  },
  secondaryText: { fontFamily: fonts.uiBold, fontSize: fp(13), color: colors.primary },
});

export default ResultsLayout;
