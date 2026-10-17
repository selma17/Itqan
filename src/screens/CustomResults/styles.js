import { StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';

export default StyleSheet.create({
  card: {
    backgroundColor: colors.bgWhite,
    borderRadius: wp(20),
    borderWidth: 1,
    borderColor: colors.borderLight,
    padding: wp(14),
    gap: wp(10),
  },
  cardHeader: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  cardTitleRow: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  diamond: {
    width: wp(7),
    height: wp(7),
    backgroundColor: colors.secondary,
    transform: [{ rotate: '45deg' }],
  },
  cardTitle: { flex: 1, textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(13), lineHeight: fp(22), color: colors.textPrimary },
  cardCount: { fontFamily: fonts.uiMedium, fontSize: fp(11), lineHeight: fp(19), color: colors.slogan },
  sectionLabel: { alignSelf: 'stretch', textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(10), lineHeight: fp(17), color: colors.textSecondary, textAlign: 'right' },

  sourceList: { gap: wp(8) },
  sourceRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(10),
    backgroundColor: colors.bgLight,
    borderRadius: wp(14),
    borderWidth: 1,
    borderColor: colors.borderLight,
    padding: wp(10),
  },
  sourceIcon: {
    width: wp(34),
    height: wp(34),
    borderRadius: wp(10),
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceTexts: { flex: 1, alignItems: 'flex-end' },
  sourceTitle: { alignSelf: 'stretch', textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(13), lineHeight: fp(22), color: colors.textPrimary },
  sourceSubtitle: { alignSelf: 'stretch', textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(10), lineHeight: fp(17), color: colors.textSecondary, textAlign: 'right' },
  sourceTag: {
    backgroundColor: '#F3EAC9',
    borderRadius: wp(8),
    paddingVertical: wp(2),
    paddingHorizontal: wp(8),
  },
  sourceTagText: { fontFamily: fonts.uiMedium, fontSize: fp(10), lineHeight: fp(17), color: colors.slogan },

  cells: { flexDirection: 'row-reverse', gap: wp(8) },
  cell: {
    flex: 1,
    backgroundColor: colors.bgLight,
    borderRadius: wp(12),
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingVertical: wp(5),
    paddingHorizontal: wp(10),
    alignItems: 'flex-end',
  },
  cellLabel: { alignSelf: 'stretch', textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(9), lineHeight: fp(15), color: colors.textSecondary },
  cellValue: { alignSelf: 'stretch', textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(12), lineHeight: fp(20), color: colors.textPrimary },
});
