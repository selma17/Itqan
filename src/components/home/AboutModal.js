import React from 'react';
import { View, TouchableOpacity, Modal, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';
import LogoMark from './LogoMark';
import { sendSentryTest } from '../../utils/errorReporting';
import { showMessage } from '../../utils/notify';

// Appui long (3 s) sur le logo : envoie une erreur de test à Sentry.
const testSentry = () => showMessage(sendSentryTest() ? 'Sentry : test envoyé' : 'Sentry : inactif');

const ABOUT_TEXT = `بسم الله الرحمن الرحيم

إتقان تطبيق لاختبار ومراجعة حفظ القرآن الكريم، يدعم عدة روايات: قالون، حفص، ورش والدوري.

• اختبارات في سورة، صفحات، حزب أو أجزاء من القرآن
• اختبار مخصص تبنيه بنفسك
• المتشابهات: مقارنتها واختبار التمييز بينها
• أخطاؤك ومراجعتها في موعدها
• إحصائيات أدائك
• مصحف للقراءة مع علامات مرجعية

نسأل الله أن يجعل هذا العمل خالصاً لوجهه الكريم.`;

// Boutons du bas : { key, icon, label } — les actions viennent de `actions[key]`.
const BUTTONS = [
  { key: 'share', icon: 'share', label: 'مشاركة' },
  { key: 'rate', icon: 'star', label: 'تقييم' },
  { key: 'mail', icon: 'mail', label: 'راسلنا' },
  { key: 'bug', icon: 'bug', label: 'إبلاغ' },
  { key: 'idea', icon: 'lightbulb', label: 'اقتراح' },
];

const AboutModal = ({ visible, version, actions, onClose }) => (
  <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
    <Pressable style={styles.overlay} onPress={onClose}>
      <Pressable style={styles.card}>
        <TouchableOpacity style={styles.closeButton} onPress={onClose} activeOpacity={0.7}>
          <Icon name="close" size={wp(16)} color={colors.textPrimary} />
        </TouchableOpacity>

        <Pressable style={styles.logo} onLongPress={testSentry} delayLongPress={3000}>
          <LogoMark size={wp(84)} />
        </Pressable>

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.text}>{ABOUT_TEXT}</Text>
        </ScrollView>

        <View style={styles.buttons}>
          {BUTTONS.map(({ key, icon, label }) => (
            <TouchableOpacity key={key} style={styles.action} onPress={actions[key]} activeOpacity={0.7}>
              <View style={styles.actionIcon}>
                <Icon name={icon} size={wp(20)} color={colors.primary} />
              </View>
              <Text style={styles.actionLabel}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Pressable>
    </Pressable>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: wp(20),
  },
  card: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '88%',
    backgroundColor: colors.bgWhite,
    borderRadius: wp(26),
    borderWidth: 1.5,
    borderColor: '#E3D193',
    paddingHorizontal: wp(20),
    paddingTop: wp(22),
    paddingBottom: wp(16),
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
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
  logo: { alignSelf: 'center', marginBottom: wp(8) },

  scroll: { flexGrow: 0, marginBottom: wp(14) },
  text: {
    fontFamily: fonts.ui,
    fontSize: fp(14),
    lineHeight: fp(27),
    color: colors.textPrimary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  buttons: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingTop: wp(14),
  },
  action: { flex: 1, alignItems: 'center', gap: wp(5) },
  actionIcon: {
    width: wp(44),
    height: wp(44),
    borderRadius: wp(14),
    backgroundColor: '#EFE8D2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: { fontFamily: fonts.uiMedium, fontSize: fp(10), lineHeight: fp(17), color: colors.textSecondary },
});

export default AboutModal;
