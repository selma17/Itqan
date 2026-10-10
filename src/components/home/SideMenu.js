import React from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp, SCREEN } from '../../utils/responsive';
import LogoDiamond from './LogoDiamond';

const MENU_WIDTH = Math.min(SCREEN.width * 0.78, 340);

const MenuItem = ({ icon, label, onPress }) => (
  <TouchableOpacity style={styles.item} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.itemIcon}>
      <Icon name={icon} size={wp(18)} color={colors.primary} />
    </View>
    <Text style={styles.itemText}>{label}</Text>
    <Icon name="chevron-left" size={wp(16)} color={colors.textSecondary} />
  </TouchableOpacity>
);

const SideMenu = ({ visible, version, onClose, actions }) => {
  const insets = useSafeAreaInsets();
  return (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
      <TouchableOpacity style={styles.panel} activeOpacity={1}>
        <View style={[styles.header, { paddingTop: insets.top + wp(16) }]}>
          <TouchableOpacity style={[styles.closeButton, { top: insets.top + wp(16) }]} onPress={onClose}>
            <Icon name="close" size={wp(16)} color={colors.textLight} />
          </TouchableOpacity>
          <LogoDiamond size={wp(46)} />
          <Text style={styles.name}>إتقان</Text>
          <Text style={styles.version}>v{version}</Text>
        </View>

        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + wp(40) }]} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>التطبيق</Text>
          <MenuItem icon="help" label="تعليمات التطبيق" onPress={actions.instructions} />
          <MenuItem icon="info" label="عن إتقان" onPress={actions.about} />

          <Text style={styles.sectionTitle}>اتصل بنا</Text>
          <MenuItem icon="alert-circle" label="الإبلاغ عن خلل" onPress={actions.reportBug} />
          <MenuItem icon="lightbulb" label="اقتراح تحديث" onPress={actions.suggest} />

          <Text style={styles.sectionTitle}>شارك إتقان</Text>
          <MenuItem icon="star" label="قيّم التطبيق" onPress={actions.rate} />
          <MenuItem icon="share" label="شارك التطبيق" onPress={actions.share} />
        </ScrollView>
      </TouchableOpacity>
    </TouchableOpacity>
  </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'flex-end' },
  panel: { width: MENU_WIDTH, height: '100%', backgroundColor: colors.bgLight },
  header: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    paddingTop: wp(40),
    paddingBottom: wp(22),
    borderBottomLeftRadius: wp(28),
  },
  closeButton: {
    position: 'absolute',
    top: wp(40),
    left: wp(16),
    width: wp(30),
    height: wp(30),
    borderRadius: wp(10),
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontFamily: fonts.quranBold,
    fontSize: fp(28),
    color: colors.textLight,
    marginTop: wp(10),
    lineHeight: fp(40),
  },
  version: { fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.secondary },
  content: { padding: wp(16), paddingBottom: wp(40) },
  sectionTitle: {
    fontFamily: fonts.uiSemiBold,
    fontSize: fp(13),
    color: colors.textSecondary,
    textAlign: 'right',
    marginTop: wp(14),
    marginBottom: wp(8),
  },
  item: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(12),
    backgroundColor: colors.bgWhite,
    borderRadius: wp(14),
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingVertical: wp(10),
    paddingHorizontal: wp(12),
    marginBottom: wp(8),
  },
  itemIcon: {
    width: wp(34),
    height: wp(34),
    borderRadius: wp(10),
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemText: {
    flex: 1,
    fontFamily: fonts.uiMedium,
    fontSize: fp(14),
    color: colors.textPrimary,
    textAlign: 'right',
  },
});

export default SideMenu;
