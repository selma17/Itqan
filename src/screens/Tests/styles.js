import { StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';

const ICON_BOX_BG = '#EFE8D2';
const CUSTOM_BG = '#F3EAC9';
const CUSTOM_BORDER = '#E3D193';

export const SELECTED_ICON_COLOR = '#E8D9A8';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  scrollContent: { paddingHorizontal: wp(20), paddingBottom: wp(80) },

  // En-tête
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: wp(12),
    marginBottom: wp(18),
  },
  riwaya: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(6) },
  riwayaDot: {
    width: wp(6),
    height: wp(6),
    backgroundColor: colors.secondary,
    transform: [{ rotate: '45deg' }],
  },
  riwayaText: { fontFamily: fonts.uiMedium, fontSize: fp(11), color: colors.slogan },
  backButton: {
    width: wp(44),
    height: wp(44),
    borderRadius: wp(14),
    backgroundColor: colors.bgWhite,
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.quranBold,
    fontSize: fp(30),
    lineHeight: fp(53),
    color: colors.primary,
    textAlign: 'right',
  },
  subtitle: {
    fontFamily: fonts.ui,
    fontSize: fp(13),
    color: colors.textSecondary,
    textAlign: 'right',
    marginBottom: wp(18),
  },

  // Grille
  grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: wp(12) },
  card: {
    width: '48%',
    flexGrow: 1,
    minHeight: wp(118),
    backgroundColor: colors.bgWhite,
    borderRadius: wp(20),
    padding: wp(12),
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  cardSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 8,
  },
  cardTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'flex-start' },
  iconBox: {
    width: wp(38),
    height: wp(38),
    borderRadius: wp(12),
    backgroundColor: ICON_BOX_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxSelected: { backgroundColor: 'rgba(255,255,255,0.12)' },
  cardTitle: {
    fontFamily: fonts.uiBold,
    fontSize: fp(14),
    color: colors.textPrimary,
    textAlign: 'right',
  },
  cardDescription: {
    fontFamily: fonts.ui,
    fontSize: fp(11),
    lineHeight: fp(18),
    color: colors.textSecondary,
    textAlign: 'right',
    marginTop: wp(2),
  },
  textSelected: { color: colors.textLight },
  descriptionSelected: { color: 'rgba(255,255,255,0.75)' },

  // Radio
  radio: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(10),
    borderWidth: 1.5,
    borderColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { backgroundColor: colors.secondary, borderColor: colors.secondary },

  // Carte « test personnalisé »
  customCard: {
    width: '100%',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(10),
    backgroundColor: CUSTOM_BG,
    borderRadius: wp(22),
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: CUSTOM_BORDER,
    paddingVertical: wp(8),
    paddingHorizontal: wp(12),
  },
  customCardSelected: { borderStyle: 'solid', borderColor: colors.secondary },
  customText: { flex: 1 },
  customIconBox: { backgroundColor: colors.secondary, width: wp(36), height: wp(36), borderRadius: wp(11) },

  // Bouton « متابعة »
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: wp(20),
    paddingBottom: wp(12),
    paddingTop: wp(8),
    backgroundColor: colors.bgLight,
  },
  continueButton: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH - wp(40),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    borderRadius: wp(16),
    paddingVertical: wp(9),
    paddingHorizontal: wp(16),
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 8,
  },
  continueText: { alignItems: 'flex-end' },
  continueTitle: { fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textLight },
  continueSub: { fontFamily: fonts.uiMedium, fontSize: fp(10), color: colors.goldButton, marginTop: 0 },
});
