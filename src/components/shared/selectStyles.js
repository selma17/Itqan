import { StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';

// Styles du déclencheur de BottomSheetSelect dans les formulaires redessinés.
export default StyleSheet.create({
  trigger: {
    borderRadius: wp(12),
    paddingVertical: wp(8),
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  text: { fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.textPrimary },
  // Variante « ajouter » (sélection multiple) : bordure en pointillés.
  addTrigger: {
    borderRadius: wp(12),
    paddingVertical: wp(8),
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.secondary,
    backgroundColor: colors.bgWhite,
    borderBottomWidth: 1,
    borderBottomColor: colors.secondary,
  },
});
