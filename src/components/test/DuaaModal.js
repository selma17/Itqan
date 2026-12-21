import React from 'react';
import { View, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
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
        <View style={styles.innerFrame} pointerEvents="none" />
        <Text style={styles.bismillah}>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</Text>
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <View style={styles.dividerDiamond} />
          <View style={styles.dividerLine} />
        </View>
        <Text style={styles.duaa}>﴿ {DUAA_TEXT} ﴾</Text>
        <Text style={styles.source}>طه • ٢٥ - ٢٨</Text>

        <View style={styles.info}>
          <Icon name="clipboard-check" size={wp(15)} color={colors.primary} />
          <Text style={styles.infoTitle} numberOfLines={1}>
            {scopeText}<Text style={styles.infoSub}>{`  ·  ${formatText}`}</Text>
          </Text>
        </View>

        <TouchableOpacity style={styles.start} onPress={onStart} activeOpacity={0.85}>
          <Text style={styles.startText}>لنبدأ</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onCancel} hitSlop={10} style={styles.cancel}>
          <Text style={styles.cancelText}>رجوع</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(20, 40, 28, 0.55)', justifyContent: 'center', paddingHorizontal: wp(24) },
  card: {
    backgroundColor: '#FFFDF7',
    width: '100%', maxWidth: 520, alignSelf: 'center',
    borderRadius: wp(26),
    borderWidth: 1.2,
    borderColor: '#D9BE6A',
    paddingHorizontal: wp(16),
    paddingTop: wp(16),
    paddingBottom: wp(10),
    alignItems: 'center',
    elevation: 12,
  },
  innerFrame: { ...StyleSheet.absoluteFillObject, margin: wp(5), borderRadius: wp(21), borderWidth: 1, borderColor: '#E8D79B' },
  bismillah: { fontFamily: fonts.quran, paddingHorizontal: wp(4), fontSize: fp(17), lineHeight: fp(28), color: colors.slogan, textAlign: 'center' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: wp(8), marginVertical: wp(4) },
  dividerLine: { width: wp(36), height: 1, backgroundColor: GOLD_BORDER },
  dividerDiamond: { width: wp(6), height: wp(6), backgroundColor: colors.secondary, transform: [{ rotate: '45deg' }] },
  duaa: { fontFamily: fonts.quran, paddingHorizontal: wp(4), fontSize: fp(21), lineHeight: fp(40), color: colors.primary, textAlign: 'center' },
  source: { marginTop: wp(6), fontFamily: fonts.uiMedium, fontSize: fp(10), color: colors.slogan, backgroundColor: '#F3EAC9', borderRadius: wp(10), paddingHorizontal: wp(12), paddingVertical: wp(2), overflow: 'hidden' },
  info: {
    alignSelf: 'stretch',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(6),
    marginTop: wp(12),
    paddingVertical: wp(6),
    paddingHorizontal: wp(10),
    borderRadius: wp(10),
    backgroundColor: '#F5F1E4',
  },
  infoTitle: { flex: 1, textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(12), color: colors.textPrimary },
  infoSub: { fontFamily: fonts.ui, color: colors.textSecondary },
  start: {
    alignSelf: 'stretch',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(10),
    minHeight: wp(44),
    marginTop: wp(10),
    borderRadius: wp(12),
    backgroundColor: colors.primary,
  },
  startText: { fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textLight },
  cancel: { marginTop: wp(6), paddingVertical: wp(4), paddingHorizontal: wp(16) },
  cancelText: { fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.textSecondary },
});

export default DuaaModal;
