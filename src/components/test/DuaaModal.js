import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

const DUAA_TEXT = 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي وَاحْلُلْ عُقْدَةً مِنْ لِسَانِي يَفْقَهُوا قَوْلِي';
const GOLD_BORDER = '#E3D193';

// دعاء avant le test, en carte posée sur l'écran du test (qui reste visible derrière).
// « آمين، لنبدأ » ferme la carte et lance le test ; le retour Android quitte (onCancel).
const DuaaModal = ({ visible, scopeText, formatText, onStart, onCancel }) => (
  <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onCancel}>
    <View style={styles.overlay}>
      <View style={styles.card}>
        {/* Bandeau vert : بسملة en or */}
        <View style={styles.band}>
          <Text style={styles.bismillah}>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</Text>
        </View>

        <View style={styles.body}>
          <Text style={styles.duaa}>﴿ {DUAA_TEXT} ﴾</Text>
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.source}>طه ٢٥ - ٢٨</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.info}>
            <Icon name="clipboard-check" size={wp(15)} color={colors.slogan} />
            <Text style={styles.infoText} numberOfLines={1}>
              {scopeText}<Text style={styles.infoSub}>{`  ·  ${formatText}`}</Text>
            </Text>
          </View>

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.start} onPress={onStart} activeOpacity={0.85}>
              <Text style={styles.startText}>لنبدأ</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancel} onPress={onCancel} activeOpacity={0.8}>
              <Text style={styles.cancelText}>رجوع</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(20, 40, 28, 0.55)', justifyContent: 'center', paddingHorizontal: wp(26) },
  card: { backgroundColor: '#FFFDF7', borderRadius: wp(22), overflow: 'hidden', borderWidth: 1, borderColor: '#D9BE6A', elevation: 12 },
  band: { backgroundColor: colors.primary, paddingVertical: wp(8), alignItems: 'center', borderBottomWidth: 2, borderBottomColor: colors.goldButton },
  bismillah: { fontFamily: fonts.quran, fontSize: fp(17), lineHeight: fp(28), color: colors.goldButton, textAlign: 'center' },
  body: { paddingHorizontal: wp(16), paddingTop: wp(12), paddingBottom: wp(14), gap: wp(10) },
  duaa: { fontFamily: fonts.quran, fontSize: fp(21), lineHeight: fp(40), color: colors.primary, textAlign: 'center' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: wp(8) },
  dividerLine: { flex: 1, height: 1, backgroundColor: GOLD_BORDER },
  source: { fontFamily: fonts.uiMedium, fontSize: fp(10), color: colors.slogan },
  info: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(6),
    paddingVertical: wp(6),
    paddingHorizontal: wp(10),
    borderRadius: wp(10),
    backgroundColor: '#F5F1E4',
  },
  infoText: { flex: 1, textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(12), color: colors.textPrimary },
  infoSub: { fontFamily: fonts.ui, color: colors.textSecondary },
  buttons: { flexDirection: 'row-reverse', gap: wp(8) },
  start: { flex: 2, minHeight: wp(44), borderRadius: wp(12), backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  startText: { fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textLight },
  cancel: { flex: 1, minHeight: wp(44), borderRadius: wp(12), borderWidth: 1, borderColor: GOLD_BORDER, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontFamily: fonts.uiMedium, fontSize: fp(14), color: colors.textSecondary },
});

export default DuaaModal;
