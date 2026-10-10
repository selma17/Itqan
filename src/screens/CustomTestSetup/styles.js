import { StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';

export default StyleSheet.create({
  rangeRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginBottom: wp(8),
    gap: wp(8),
  },
  rangeInputs: { flex: 1, flexDirection: 'row-reverse', gap: wp(10) },
  inputGroup: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(6),
  },
  inputLabel: { fontFamily: fonts.ui, fontSize: fp(11), color: colors.textSecondary },
  input: {
    flex: 1,
    height: wp(34),
    padding: 0,
    backgroundColor: colors.bgLight,
    borderRadius: wp(11),
    textAlign: 'center',
    fontFamily: fonts.uiBold,
    fontSize: fp(14),
    color: colors.primary,
  },
  removeButton: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(10),
    backgroundColor: colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: { fontSize: fp(9), color: colors.textSecondary },
  addButton: {
    paddingVertical: wp(8),
    borderRadius: wp(12),
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.secondary,
    alignItems: 'center',
  },
  addButtonText: { fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.textPrimary },
});
