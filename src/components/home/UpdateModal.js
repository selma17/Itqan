import React from 'react';
import { View, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';

const UpdateModal = ({ visible, info, onUpdate, onLater }) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onLater}>
    <View style={styles.overlay}>
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <Icon name="download" size={wp(28)} color={colors.secondary} />
        </View>

        <Text style={styles.title}>تحديث جديد متاح</Text>
        {info?.version ? <Text style={styles.version}>{info.version}</Text> : null}

        <View style={styles.divider} />
        <Text style={styles.desc}>{info?.description}</Text>
        <View style={styles.divider} />

        <TouchableOpacity style={styles.updateBtn} onPress={onUpdate} activeOpacity={0.85}>
          <Text style={styles.updateText}>تحديث الآن</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.laterBtn} onPress={onLater} activeOpacity={0.7}>
          <Text style={styles.laterText}>لاحقاً</Text>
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
    padding: wp(24),
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.bgWhite,
    borderRadius: wp(24),
    paddingTop: wp(22),
    overflow: 'hidden',
  },
  iconWrap: {
    width: wp(60),
    height: wp(60),
    borderRadius: wp(18),
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: wp(10),
  },
  title: { fontFamily: fonts.uiBold, fontSize: fp(18), color: colors.primary, textAlign: 'center' },
  version: {
    fontFamily: fonts.uiMedium,
    fontSize: fp(13),
    color: colors.secondary,
    textAlign: 'center',
    marginTop: wp(2),
    marginBottom: wp(12),
  },
  divider: { height: 1, backgroundColor: colors.borderLight, marginHorizontal: wp(16) },
  desc: {
    fontFamily: fonts.ui,
    fontSize: fp(14),
    lineHeight: fp(24),
    color: colors.textPrimary,
    textAlign: 'right',
    writingDirection: 'rtl',
    padding: wp(18),
  },
  updateBtn: {
    margin: wp(16),
    marginBottom: wp(6),
    backgroundColor: colors.primary,
    borderRadius: wp(14),
    paddingVertical: wp(13),
    alignItems: 'center',
  },
  updateText: { fontFamily: fonts.uiSemiBold, fontSize: fp(15), color: colors.textLight },
  laterBtn: { paddingVertical: wp(12), alignItems: 'center', marginBottom: wp(6) },
  laterText: { fontFamily: fonts.ui, fontSize: fp(13), color: colors.textSecondary },
});

export default UpdateModal;
