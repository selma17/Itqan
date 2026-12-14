import { StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';

export default StyleSheet.create({
  // Ordre visuel : « من » à droite, « إلى » à gauche, flèche au milieu.
  rangeRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  pageBox: {
    flex: 1,
    backgroundColor: colors.bgLight,
    borderRadius: wp(14),
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingVertical: wp(8),
    paddingHorizontal: wp(12),
    alignItems: 'flex-end',
  },
  pageBoxLabel: { fontFamily: fonts.ui, fontSize: fp(10), color: colors.textSecondary },
  pageBoxInput: {
    alignSelf: 'stretch',
    padding: 0,
    textAlign: 'right',
    fontFamily: fonts.uiBold,
    fontSize: fp(20),
    color: colors.primary,
  },
  pageCount: {
    fontFamily: fonts.uiMedium,
    fontSize: fp(12),
    color: colors.primary,
    textAlign: 'right',
    marginTop: wp(10),
  },
  helpRow: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: wp(6), marginTop: wp(10) },
  helpText: {
    flex: 1,
    fontFamily: fonts.ui,
    fontSize: fp(11),
    lineHeight: fp(18),
    color: colors.textSecondary,
    textAlign: 'right',
  },
});
