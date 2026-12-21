import React from 'react';
import { View, TouchableOpacity, Modal, Pressable, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import { FAULT_TYPES } from '../../constants/faultTypes';

const GOLD_BORDER = '#E3D193';
const CREAM = '#F3EAC9';

const TypeChip = ({ type, selected, onPress }) => (
  <TouchableOpacity
    style={[styles.chip, selected && styles.chipSelected]}
    onPress={onPress}
    activeOpacity={0.8}
    accessibilityRole="radio"
    accessibilityState={{ selected }}
  >
    <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{type.label}</Text>
    <Text style={[styles.chipHint, selected && styles.chipHintSelected]} numberOfLines={1}>{type.hint}</Text>
  </TouchableOpacity>
);

const StepButton = ({ icon, onPress, disabled, label }) => (
  <TouchableOpacity
    style={[styles.stepButton, disabled && styles.disabled]}
    onPress={onPress}
    disabled={disabled}
    activeOpacity={0.7}
    accessibilityLabel={label}
  >
    <Icon name={icon} size={wp(18)} color={colors.primary} />
  </TouchableOpacity>
);

// Panneau « ما نوع الخطأ؟ » : type de faute (facultatif) et آية où l'on a trébuché.
// location : { title, text, onPrevious, onNext, canPrevious, canNext } — absent pour un simple choix de type.
// dontAsk : { value, onToggle } — case « ne plus demander pendant le test », facultative.
// similar : { options: [{ key, ref, text }], value, onSelect } — quand le type « متشابه » est choisi
//   et que la آية a des متشابهات connues : avec quelle آية on a confondu (facultatif, null = « لا أدري »).
// Toucher en dehors du panneau ou le bouton retour annule (onClose) : la réponse n'est pas comptée.
const MistakeSheet = ({
  visible,
  title = 'ما نوع الخطأ؟',
  selectedType,
  onSelectType,
  location,
  dontAsk,
  similar,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  onClose,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={[styles.sheet, { paddingBottom: wp(16) + insets.bottom }]}>
          <View style={styles.handle} />
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.optional}>اختياري</Text>
          </View>

          <View style={styles.grid}>
            {FAULT_TYPES.map(type => (
              <TypeChip
                key={type.id}
                type={type}
                selected={selectedType === type.id}
                onPress={() => onSelectType(selectedType === type.id ? null : type.id)}
              />
            ))}
          </View>

          {selectedType === 'similar' && similar?.options?.length ? (
            <View style={styles.similar}>
              <View style={styles.titleRow}>
                <Text style={styles.similarTitle}>مع أي آية خلطت؟</Text>
                <Text style={styles.optional}>اختياري</Text>
              </View>
              {[...similar.options, { key: null, ref: 'لا أدري', text: '' }].map(o => {
                const on = similar.value === o.key;
                return (
                  <TouchableOpacity
                    key={o.key ?? 'none'}
                    style={[styles.similarRow, on && styles.similarRowOn]}
                    onPress={() => similar.onSelect(o.key)}
                    activeOpacity={0.8}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                  >
                    <Text style={styles.similarRef} numberOfLines={1}>{o.ref}</Text>
                    {o.text ? <Text style={styles.similarText} numberOfLines={1}>{o.text}</Text> : null}
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : null}

          {location ? (
            <View style={styles.location}>
              <View style={styles.locationTexts}>
                <Text style={styles.locationLabel}>أين تعثّرت؟</Text>
                <Text style={styles.locationTitle}>{location.title}</Text>
                <Text style={styles.locationVerse} numberOfLines={1}>{location.text}</Text>
              </View>
              <StepButton icon="chevron-right" label="الآية السابقة" onPress={location.onPrevious} disabled={!location.canPrevious} />
              <StepButton icon="chevron-left" label="الآية التالية" onPress={location.onNext} disabled={!location.canNext} />
            </View>
          ) : null}

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.primary} onPress={onPrimary} activeOpacity={0.85}>
              <Text style={styles.primaryText}>{primaryLabel}</Text>
            </TouchableOpacity>
            {secondaryLabel ? (
              <TouchableOpacity style={styles.secondary} onPress={onSecondary} activeOpacity={0.8}>
                <Text style={styles.secondaryText}>{secondaryLabel}</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {dontAsk ? (
            <TouchableOpacity
              style={styles.checkRow}
              onPress={dontAsk.onToggle}
              activeOpacity={0.7}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: dontAsk.value }}
            >
              <View style={[styles.checkBox, dontAsk.value && styles.checkBoxOn]}>
                {dontAsk.value ? <Icon name="check" size={wp(12)} color={colors.textLight} strokeWidth={3} /> : null}
              </View>
              <Text style={styles.checkText}>لا تسألني أثناء الاختبار، أصنّف أخطائي في النهاية</Text>
            </TouchableOpacity>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(20, 40, 28, 0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#FFFDF6',
    // Tablette : feuille centrée, pas plus large que la colonne de contenu.
    width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center',
    borderTopLeftRadius: wp(24),
    borderTopRightRadius: wp(24),
    paddingTop: wp(10),
    paddingHorizontal: wp(16),
    gap: wp(12),
  },
  handle: { alignSelf: 'center', width: wp(44), height: wp(5), borderRadius: wp(3), backgroundColor: '#D9CFB0' },
  titleRow: { flexDirection: 'row-reverse', alignItems: 'baseline', justifyContent: 'space-between' },
  title: { fontFamily: fonts.uiBold, fontSize: fp(18), color: colors.textPrimary },
  optional: { fontFamily: fonts.ui, fontSize: fp(12), color: colors.slogan },

  grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: wp(8) },
  chip: {
    width: '47%',
    flexGrow: 1,
    minHeight: wp(56),
    paddingVertical: wp(7),
    paddingHorizontal: wp(12),
    borderRadius: wp(14),
    borderWidth: 1.5,
    borderColor: GOLD_BORDER,
    backgroundColor: colors.bgWhite,
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipLabel: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textPrimary },
  chipLabelSelected: { color: colors.textLight },
  chipHint: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(11), color: colors.textSecondary },
  chipHintSelected: { color: '#DDE9E1' },

  similar: { backgroundColor: CREAM, borderRadius: wp(14), padding: wp(10), gap: wp(6) },
  similarTitle: { fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textPrimary },
  similarRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(8),
    minHeight: wp(44),
    paddingHorizontal: wp(10),
    borderRadius: wp(12),
    borderWidth: 1,
    borderColor: GOLD_BORDER,
    backgroundColor: '#FFFDF6',
  },
  similarRowOn: { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.bgWhite },
  similarRef: { fontFamily: fonts.uiBold, fontSize: fp(13), color: colors.textPrimary, minWidth: wp(80), textAlign: 'right' },
  similarText: {
    flex: 1,
    textAlign: 'right',
    writingDirection: 'rtl',
    fontFamily: 'ScheherazadeNew_400Regular',
    fontSize: fp(16),
    color: '#000',
  },

  location: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(8),
    backgroundColor: CREAM,
    borderRadius: wp(14),
    paddingVertical: wp(8),
    paddingHorizontal: wp(12),
  },
  locationTexts: { flex: 1 },
  locationLabel: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(11), color: colors.slogan },
  locationTitle: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textPrimary },
  locationVerse: {
    textAlign: 'right',
    writingDirection: 'rtl',
    fontFamily: 'ScheherazadeNew_400Regular',
    fontSize: fp(16),
    color: '#000',
  },
  stepButton: {
    width: wp(44),
    height: wp(44),
    borderRadius: wp(12),
    borderWidth: 1,
    borderColor: GOLD_BORDER,
    backgroundColor: colors.bgWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.35 },

  buttons: { flexDirection: 'row-reverse', gap: wp(10) },
  primary: {
    flex: 1.6,
    minHeight: wp(50),
    borderRadius: wp(14),
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: { fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textLight },
  secondary: {
    flex: 1,
    minHeight: wp(50),
    borderRadius: wp(14),
    borderWidth: 1,
    borderColor: GOLD_BORDER,
    backgroundColor: colors.bgWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: { fontFamily: fonts.uiMedium, fontSize: fp(14), color: colors.textSecondary },

  checkRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8), minHeight: wp(36) },
  checkBox: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(6),
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxOn: { backgroundColor: colors.primary },
  checkText: { flex: 1, textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(12), color: colors.textSecondary },
});

export default MistakeSheet;
