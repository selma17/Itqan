import React from 'react';
import { View, TouchableOpacity, Modal, Pressable, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';

const GOLD_BORDER = '#E3D193';

const ActionButton = ({ riwaya, isActive, isDownloaded, isDownloading, progress, onSelect, onDownload, onDelete }) => {
  const canSelect = riwaya.defaultBundled || isDownloaded;

  if (isDownloading) {
    return (
      <View style={styles.progress}>
        <ActivityIndicator color={colors.primary} size="small" />
        <Text style={styles.progressText}>{Math.round(progress * 100)}%</Text>
      </View>
    );
  }

  if (!canSelect) {
    return (
      <TouchableOpacity style={styles.download} onPress={onDownload} activeOpacity={0.85}>
        <Icon name="download" size={wp(14)} color={colors.goldButton} />
        <Text style={styles.downloadText}>تحميل</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.actions}>
      <TouchableOpacity
        style={[styles.select, isActive && styles.selectActive]}
        onPress={isActive ? undefined : onSelect}
        activeOpacity={isActive ? 1 : 0.8}
      >
        {isActive ? (
          <Icon name="check" size={wp(14)} color={colors.textLight} strokeWidth={2.6} />
        ) : (
          <Text style={styles.selectText}>اختر</Text>
        )}
      </TouchableOpacity>
      {!riwaya.defaultBundled && (
        <TouchableOpacity style={styles.delete} onPress={onDelete} activeOpacity={0.7} hitSlop={6}>
          <Icon name="trash" size={wp(15)} color={colors.error} />
        </TouchableOpacity>
      )}
    </View>
  );
};

// Feuille de choix de la riwaya (tests ou mushaf) : sélection, téléchargement et suppression.
// riwayat : [{ id, nameAr, fullNameAr, region, locked, defaultBundled }]
const RiwayaSheet = ({
  visible,
  title,
  riwayat,
  activeId,
  downloadedMap,
  fileSizeMap,
  downloading,
  downloadProgress,
  onSelect,
  onDownload,
  onDelete,
  onClose,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={[styles.sheet, { paddingBottom: wp(16) + insets.bottom }]}>
          <View style={styles.handle} />
          <View style={styles.titleRow}>
            <View style={styles.diamond} />
            <Text style={styles.title}>{title}</Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {riwayat.map((riwaya) => {
              const isActive = activeId === riwaya.id;
              const size = fileSizeMap[riwaya.id];
              return (
                <View
                  key={riwaya.id}
                  style={[styles.card, isActive && styles.cardActive, riwaya.locked && styles.cardLocked]}
                >
                  <View style={styles.info}>
                    <View style={styles.nameRow}>
                      <Text style={styles.name}>{riwaya.nameAr}</Text>
                      {riwaya.locked && (
                        <View style={styles.soon}>
                          <Text style={styles.soonText}>قريباً</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.fullName}>{riwaya.fullNameAr}</Text>
                    <View style={styles.metaRow}>
                      <Text style={styles.meta}>{riwaya.region}</Text>
                      {size ? <Text style={styles.size}>{size} MB</Text> : null}
                    </View>
                  </View>

                  {!riwaya.locked && (
                    <ActionButton
                      riwaya={riwaya}
                      isActive={isActive}
                      isDownloaded={downloadedMap[riwaya.id]}
                      isDownloading={downloading === riwaya.id}
                      progress={downloadProgress}
                      onSelect={() => onSelect(riwaya.id)}
                      onDownload={() => onDownload(riwaya.id)}
                      onDelete={() => onDelete(riwaya.id)}
                    />
                  )}
                </View>
              );
            })}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.bgLight,
    // Tablette : feuille centrée, pas plus large que la colonne de contenu.
    width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center',
    borderTopLeftRadius: wp(26),
    borderTopRightRadius: wp(26),
    paddingHorizontal: wp(16),
    paddingTop: wp(10),
    maxHeight: '75%',
  },
  handle: {
    width: wp(40),
    height: wp(4),
    borderRadius: wp(2),
    backgroundColor: colors.borderLight,
    alignSelf: 'center',
    marginBottom: wp(12),
  },
  titleRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8), marginBottom: wp(12) },
  diamond: {
    width: wp(7),
    height: wp(7),
    backgroundColor: colors.secondary,
    transform: [{ rotate: '45deg' }],
  },
  title: { fontFamily: fonts.uiBold, fontSize: fp(16), lineHeight: fp(26), color: colors.textPrimary },
  list: { gap: wp(10) },

  card: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(12),
    backgroundColor: colors.bgWhite,
    borderRadius: wp(16),
    borderWidth: 1,
    borderColor: colors.borderLight,
    padding: wp(12),
  },
  cardActive: { borderColor: GOLD_BORDER, backgroundColor: '#FBF6E4' },
  cardLocked: { opacity: 0.55 },
  info: { flex: 1, alignItems: 'flex-end' },
  nameRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  name: { fontFamily: fonts.uiBold, fontSize: fp(15), lineHeight: fp(24), color: colors.textPrimary },
  soon: {
    backgroundColor: '#F3EAC9',
    borderRadius: wp(8),
    paddingVertical: wp(1),
    paddingHorizontal: wp(8),
  },
  soonText: { fontFamily: fonts.uiMedium, fontSize: fp(10), lineHeight: fp(17), color: colors.slogan },
  fullName: { fontFamily: fonts.ui, fontSize: fp(11), lineHeight: fp(19), color: colors.textSecondary, textAlign: 'right' },
  metaRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  meta: { fontFamily: fonts.ui, fontSize: fp(10), lineHeight: fp(17), color: colors.textSecondary },
  size: { fontFamily: fonts.uiMedium, fontSize: fp(10), lineHeight: fp(17), color: colors.primary },

  actions: { flexDirection: 'row', alignItems: 'center', gap: wp(8) },
  select: {
    minWidth: wp(64),
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: wp(8),
    paddingHorizontal: wp(14),
    borderRadius: wp(12),
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  selectActive: { backgroundColor: colors.primary },
  selectText: { fontFamily: fonts.uiBold, fontSize: fp(12), lineHeight: fp(20), color: colors.primary },
  delete: {
    width: wp(32),
    height: wp(32),
    borderRadius: wp(10),
    backgroundColor: '#F7E1E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  download: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(6),
    backgroundColor: colors.primary,
    borderRadius: wp(12),
    paddingVertical: wp(8),
    paddingHorizontal: wp(14),
  },
  downloadText: { fontFamily: fonts.uiBold, fontSize: fp(12), lineHeight: fp(20), color: colors.textLight },
  progress: { alignItems: 'center', gap: wp(4), minWidth: wp(64) },
  progressText: { fontFamily: fonts.uiBold, fontSize: fp(11), color: colors.primary },
});

export default RiwayaSheet;
