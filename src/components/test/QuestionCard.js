import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useFonts, ScheherazadeNew_400Regular } from '@expo-google-fonts/scheherazade-new';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp } from '../../utils/responsive';
import { BlurView } from '@sbaiahmed1/react-native-blur';

const BORDER = '#E3D193';
const BLUR_AMOUNT = 25;

// Carte de la question : numéro + sourate + consigne, puis le verset dans un cadre de mushaf.
// footerItems : petites mentions séparées par des losanges (verset, page, juz).
const QuestionCard = ({
  badge,
  surahName,
  verseNumber,
  showSurahName,
  text,
  fontSize,
  footerItems,
  textAlign = 'center',
}) => {
  useFonts({ ScheherazadeNew_400Regular });
  // L'œil rend le verset flou (le choix est conservé d'une question à l'autre).
  const [blurred, setBlurred] = useState(false);
  const verseStyle = { fontSize, lineHeight: fontSize * 1.8, textAlign };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
        <View style={styles.titles}>
          <Text style={styles.surahName}>{showSurahName ? `سورة ${surahName}` : '-------'}</Text>
          <Text style={styles.instruction}>اقرأ من قوله تعالى (آية {verseNumber})</Text>
        </View>
        <TouchableOpacity style={styles.eye} onPress={() => setBlurred(b => !b)} activeOpacity={0.7}>
          <Icon name={blurred ? 'eye-off' : 'eye'} size={wp(16)} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.frame}>
        <Text style={styles.bismillah}>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</Text>
        <View style={styles.verseArea}>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.text, verseStyle]}>{text}</Text>
          </ScrollView>
          {blurred && (
            <BlurView
              style={[StyleSheet.absoluteFill, styles.blur]}
              blurType="light"
              blurAmount={BLUR_AMOUNT}
              pointerEvents="none"
            />
          )}
        </View>
        <View style={styles.footer}>
          {footerItems.map((item, i) => (
            <React.Fragment key={i}>
              {i > 0 && <View style={styles.footerDot} />}
              <Text style={styles.footerText}>{item}</Text>
            </React.Fragment>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.bgWhite,
    borderRadius: wp(20),
    borderWidth: 1.5,
    borderColor: BORDER,
    padding: wp(12),
    gap: wp(10),
  },
  header: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(10) },
  badge: {
    width: wp(34),
    height: wp(34),
    borderRadius: wp(10),
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontFamily: fonts.uiBold, fontSize: fp(13), color: colors.goldButton },
  titles: { flex: 1, alignItems: 'flex-end' },
  surahName: { alignSelf: 'stretch', textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textPrimary },
  instruction: { alignSelf: 'stretch', textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(10), color: colors.textSecondary },
  eye: {
    width: wp(32),
    height: wp(32),
    borderRadius: wp(10),
    backgroundColor: '#EFE8D2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    flex: 1,
    backgroundColor: '#FFFDF6',
    borderRadius: wp(14),
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: wp(14),
    paddingVertical: wp(8),
  },
  bismillah: {
    fontFamily: fonts.quran,
    fontSize: fp(13),
    color: colors.slogan,
    textAlign: 'center',
  },
  verseArea: { flex: 1, borderRadius: wp(12), overflow: 'hidden' },
  blur: { borderRadius: wp(12) },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingVertical: wp(8) },
  text: {
    color: '#000000',
    writingDirection: 'rtl',
    fontFamily: 'ScheherazadeNew_400Regular',
    includeFontPadding: false,
  },
  footer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(8),
    marginTop: wp(12),
    paddingTop: wp(4),
  },
  footerDot: {
    width: wp(5),
    height: wp(5),
    backgroundColor: colors.secondary,
    transform: [{ rotate: '45deg' }],
  },
  footerText: { fontFamily: fonts.ui, fontSize: fp(10), color: colors.textSecondary },
});

export default QuestionCard;
