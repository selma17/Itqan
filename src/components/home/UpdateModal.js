import React from 'react';
import { View, TouchableOpacity, Modal, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../shared/AppText';
import LogoMark from './LogoMark';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';

// Texte de version.json → lignes { title, text }. « • العنوان: التفاصيل » donne un titre et un
// détail ; une ligne sans titre court avant « : » reste un texte simple.
const parseNews = (description) =>
  (description || '')
    .split('\n')
    .map(line => line.replace(/^[\s•\-–*]+/, '').trim())
    .filter(Boolean)
    .map(line => {
      const m = line.match(/^([^:]{1,30}):\s+(.+)$/);
      return m ? { title: m[1].trim(), text: m[2] } : { title: null, text: line };
    });

// Alerte de mise à jour : panneau qui monte du bas, avec la liste des nouveautés.
const UpdateModal = ({ visible, info, onUpdate, onLater }) => {
  const insets = useSafeAreaInsets();
  const news = parseNews(info?.description);

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onLater}>
      <View style={styles.overlay}>
        <View style={[styles.sheet, { paddingBottom: insets.bottom + wp(18) }]}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <LogoMark size={wp(66)} />
            <View style={styles.headerText}>
              <Text style={styles.title}>تحديث جديد متاح</Text>
              {info?.version ? <Text style={styles.version}>{`الإصدار ${info.version}`}</Text> : null}
            </View>
          </View>

          {/* Liste longue ou petit écran : elle défile, les boutons restent visibles. */}
          <ScrollView style={styles.news} contentContainerStyle={styles.newsContent} bounces={false}>
            {news.length === 1 && !news[0].title ? (
              <Text style={styles.message}>{news[0].text}</Text>
            ) : news.map((item, i) => (
              <View key={i} style={[styles.row, i > 0 && styles.rowBorder]}>
                <View style={styles.check}>
                  <Icon name="check" size={wp(15)} color={colors.primary} strokeWidth={3} />
                </View>
                <View style={styles.rowText}>
                  {item.title ? <Text style={styles.itemTitle}>{item.title}</Text> : null}
                  <Text style={item.title ? styles.itemDetail : styles.itemText}>{item.text}</Text>
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.updateBtn} onPress={onUpdate} activeOpacity={0.85}>
              <Icon name="download" size={wp(21)} color={colors.goldButton} strokeWidth={2.4} />
              <Text style={styles.updateText} numberOfLines={1}>تحديث الآن</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.laterBtn} onPress={onLater} activeOpacity={0.7}>
              <Text style={styles.laterText} numberOfLines={1}>لاحقاً</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// lineHeight d'au moins 1,7 x fontSize : plus bas, Android coupe la queue des lettres ح / ج / ع.
const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    maxHeight: '88%',
    alignSelf: 'center',
    backgroundColor: colors.bgWhite,
    borderTopLeftRadius: wp(28),
    borderTopRightRadius: wp(28),
    paddingTop: wp(10),
    paddingHorizontal: wp(18),
  },
  handle: { width: wp(44), height: wp(5), borderRadius: wp(3), backgroundColor: '#D5D2C6', alignSelf: 'center', marginBottom: wp(14) },
  header: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(14) },
  headerText: { flex: 1 },
  title: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(23), lineHeight: fp(42), color: colors.textPrimary },
  version: { textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.uiMedium, fontSize: fp(16), lineHeight: fp(25), color: '#7A5E12' },
  news: { flexGrow: 0, flexShrink: 1, marginVertical: wp(14), backgroundColor: colors.bgLight, borderRadius: wp(18) },
  newsContent: { paddingHorizontal: wp(14), paddingVertical: wp(4) },
  row: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: wp(10), paddingVertical: wp(10) },
  rowBorder: { borderTopWidth: 1, borderTopColor: '#E3DDCB' },
  check: { width: wp(24), height: wp(24), borderRadius: wp(12), backgroundColor: '#DCE9E0', alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1 },
  itemTitle: { textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.uiBold, fontSize: fp(17), lineHeight: fp(31), color: colors.textPrimary },
  itemDetail: { textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.ui, fontSize: fp(14), lineHeight: fp(25), color: '#4F5E53' },
  itemText: { textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.uiMedium, fontSize: fp(15), lineHeight: fp(27), color: colors.textPrimary },
  message: { textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.uiMedium, fontSize: fp(17), lineHeight: fp(30), color: colors.textPrimary, paddingVertical: wp(10) },
  buttons: { flexDirection: 'row-reverse', gap: wp(10) },
  updateBtn: {
    flex: 1,
    minHeight: wp(56),
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(8),
    backgroundColor: colors.primary,
    borderRadius: wp(16),
  },
  updateText: { fontFamily: fonts.uiBold, fontSize: fp(19), lineHeight: fp(32), color: colors.textLight },
  laterBtn: { width: wp(104), minHeight: wp(56), alignItems: 'center', justifyContent: 'center', backgroundColor: '#EEF3EF', borderRadius: wp(16) },
  laterText: { fontFamily: fonts.uiSemiBold, fontSize: fp(17), color: colors.primary },
});

export default UpdateModal;
