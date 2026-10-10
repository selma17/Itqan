import React from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';
import LogoDiamond from './LogoDiamond';

const ABOUT_TEXT = `بسم الله الرحمن الرحيم

إتقان هو تطبيق مخصص لاختبار ومراجعة حفظ القرآن الكريم، يدعم عدة روايات: قالون عن نافع، حفص عن عاصم، وورش عن نافع (قريباً).

يوفر التطبيق عدة أنماط للاختبار:
• مواضع في سورة معينة
• مواضع في صفحات معينة
• مواضع في حزب معيّن
• مواضع شاملة من القرآن (أرباع، أنصاف، أثلاث، أسداس)
• إنشاء اختبار مخصص

كما يوفر التطبيق مصحفا للقراءة ، تتوفر فيه خاصية التنقل بين السور ، الأجزاء و الأحزاب. مع إمكانية إضافة العديد من العلامات المرجعية و حذفها في أي وقت بطريقة سهلة.

الهدف من التطبيق هو مساعدة حفظة القرآن الكريم على تثبيت حفظهم ومراجعة ما حفظوه بطريقة منظمة وممتعة.

نسأل الله أن يجعل هذا العمل خالصاً لوجهه الكريم.`;

const AboutModal = ({ visible, onClose }) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <View style={styles.overlay}>
      <View style={styles.card}>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Icon name="close" size={wp(16)} color={colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.logo}>
          <LogoDiamond size={wp(50)} />
        </View>
        <Text style={styles.title}>عن إتقان</Text>
        <View style={styles.divider} />

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.text}>{ABOUT_TEXT}</Text>
        </ScrollView>

        <TouchableOpacity style={styles.okButton} onPress={onClose} activeOpacity={0.85}>
          <Text style={styles.okText}>حسناً</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: wp(20),
  },
  card: {
    width: '100%',
    maxWidth: 500,
    maxHeight: '85%',
    backgroundColor: colors.bgWhite,
    borderRadius: wp(24),
    padding: wp(22),
  },
  closeButton: {
    position: 'absolute',
    top: wp(14),
    left: wp(14),
    width: wp(32),
    height: wp(32),
    borderRadius: wp(10),
    backgroundColor: colors.bgLight,
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  logo: { alignSelf: 'center', marginTop: wp(14), marginBottom: wp(10) },
  title: {
    fontFamily: fonts.quranBold,
    fontSize: fp(26),
    lineHeight: fp(38),
    color: colors.primary,
    textAlign: 'center',
  },
  divider: {
    width: wp(50),
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.secondary,
    alignSelf: 'center',
    marginVertical: wp(12),
  },
  scroll: { flexGrow: 0, marginBottom: wp(16) },
  text: {
    fontFamily: fonts.ui,
    fontSize: fp(14),
    lineHeight: fp(26),
    color: colors.textPrimary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  okButton: {
    backgroundColor: colors.primary,
    borderRadius: wp(14),
    paddingVertical: wp(13),
    alignItems: 'center',
  },
  okText: { fontFamily: fonts.uiSemiBold, fontSize: fp(15), color: colors.textLight },
});

export default AboutModal;
