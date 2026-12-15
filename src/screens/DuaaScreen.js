import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import colors from '../styles/homeColors';
import fonts from '../styles/typography';
import { Icon } from '../icones';
import { wp, fp } from '../utils/responsive';
import { useQuran } from '../context/QuranContext';
import FormScreenLayout from '../components/shared/FormScreenLayout';

const DUAA_TEXT = 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي وَاحْلُلْ عُقْدَةً مِنْ لِسَانِي يَفْقَهُوا قَوْلِي';
const GOLD_BORDER = '#E3D193';
const OUTER_BORDER = '#D9BE6A';
const INNER_BORDER = '#E8D79B';

// Fond très léger : blanc en haut, crème à peine teinté en bas.
const CardGradient = ({ width, height }) => {
  if (!width || !height) return null;
  return (
    <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
      <Defs>
        <LinearGradient id="cardBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#FBF6E6" />
        </LinearGradient>
      </Defs>
      <Rect width={width} height={height} fill="url(#cardBg)" />
    </Svg>
  );
};

const DuaaScreen = ({ navigation, route }) => {
  const { quranData } = useQuran();
  const {
    testType,
    surahNumber,
    pageFrom,
    pageTo,
    hizbNumber,
    hizbFrom,
    hizbTo,
    partLabel,
    selectionMode,
    questionCount,
    sourceType,
    selectedSurahs,
    pageRanges,
    selectedHizbs,
    mode,
    versesToRead,
    showSurahName,
  } = route.params;
  const [cardSize, setCardSize] = useState({ width: 0, height: 0 });
  if (!quranData) return null;

  const handleReady = () => {
    // Test personnalisé (CustomTest) ou test standard (Test).
    // replace : le du'a laisse sa place au test, il ne réapparaît pas en revenant en arrière.
    if (sourceType) {
      navigation.replace('CustomTest', {
        sourceType,
        selectedSurahs,
        pageRanges,
        selectedHizbs,
        questionCount,
        mode,
        versesToRead,
        showSurahName,
      });
    } else {
      navigation.replace('Test', {
        testType,
        surahNumber,
        pageFrom,
        pageTo,
        hizbNumber,
        hizbFrom,
        hizbTo,
        partLabel,
        selectionMode,
        questionCount,
        showSurahName,
      });
    }
  };

  // Phrase décrivant le périmètre du test (« مواضع في سورة البقرة »...).
  const getScopeText = () => {
    const surahName = (n) => quranData.surahs.find(s => s.number === n)?.name;

    if (sourceType === 'surahs') {
      if (selectedSurahs?.length === 1) return `مواضع في سورة ${surahName(selectedSurahs[0]) ?? selectedSurahs[0]}`;
      if (selectedSurahs?.length > 1) return `مواضع في ${selectedSurahs.length} سور`;
      return 'مواضع من القرآن';
    }
    if (sourceType === 'pages') {
      const totalPages = pageRanges?.reduce((sum, r) => sum + (parseInt(r.to, 10) - parseInt(r.from, 10) + 1), 0) || 0;
      return `مواضع في ${totalPages} صفحة`;
    }
    if (sourceType === 'hizbs') {
      return selectedHizbs?.length === 1
        ? `مواضع في الحزب ${selectedHizbs[0]}`
        : `مواضع في ${selectedHizbs?.length || 0} أحزاب`;
    }

    if (testType === 'surah') return `مواضع في سورة ${surahName(surahNumber) ?? surahNumber}`;
    if (testType === 'Hizb') return `مواضع في الحزب ${hizbNumber}`;
    if (testType === 'GeneralPart') return `مواضع في ${partLabel || 'جزء من القرآن'}`;
    return `مواضع في الصفحات ${pageFrom} - ${pageTo}`;
  };

  const orderMode = sourceType ? mode : selectionMode;
  const orderLabel = orderMode === 'sequential' ? 'متسلسل' : 'عشوائي';
  const countLabel = questionCount ? `${questionCount} أسئلة` : 'عدد غير محدد';

  return (
    <FormScreenLayout
      title="قبل البدء"
      subtitle="اختبر القرآن الكريم"
      onBack={() => navigation.goBack()}
      onStart={handleReady}
      startLabel="آمين، لنبدأ"
      overlap={wp(60)}
      headerChildren={<Text style={styles.hint}>اقرأ الدعاء بتمهّل قبل أن تبدأ</Text>}
    >
      <View>
        <View style={styles.card} onLayout={(e) => setCardSize(e.nativeEvent.layout)}>
          <CardGradient width={cardSize.width} height={cardSize.height} />
          <View style={styles.innerFrame} pointerEvents="none" />

          <View style={styles.content}>
            <Text style={styles.bismillah}>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</Text>
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <View style={styles.dividerDiamond} />
              <View style={styles.dividerLine} />
            </View>
            <Text style={styles.duaa}>﴿ {DUAA_TEXT} ﴾</Text>
            <View style={styles.source}>
              <Text style={styles.sourceText}>طه • ٢٥ - ٢٨</Text>
            </View>
          </View>
        </View>

      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoIcon}>
          <Icon name="clipboard-check" size={wp(20)} color={colors.primary} />
        </View>
        <View style={styles.infoTexts}>
          <Text style={styles.infoTitle}>{countLabel} · {orderLabel}</Text>
          <Text style={styles.infoSubtitle} numberOfLines={1}>{getScopeText()}</Text>
        </View>
      </View>
    </FormScreenLayout>
  );
};

const styles = StyleSheet.create({
  hint: {
    fontFamily: fonts.ui,
    fontSize: fp(12),
    lineHeight: fp(20),
    color: colors.textLight,
    textAlign: 'center',
    marginTop: wp(8),
  },

  card: {
    backgroundColor: colors.bgWhite,
    borderRadius: wp(26),
    borderWidth: 1.2,
    borderColor: OUTER_BORDER,
    overflow: 'hidden',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 8,
  },
  innerFrame: {
    ...StyleSheet.absoluteFillObject,
    margin: wp(5),
    borderRadius: wp(21),
    borderWidth: 1,
    borderColor: INNER_BORDER,
  },
  content: {
    paddingHorizontal: wp(20),
    paddingTop: wp(22),
    paddingBottom: wp(22),
    alignItems: 'center',
  },
  bismillah: {
    fontFamily: fonts.quran,
    fontSize: fp(20),
    lineHeight: fp(32),
    color: colors.slogan,
    textAlign: 'center',
  },
  divider: { flexDirection: 'row', alignItems: 'center', gap: wp(8), marginVertical: wp(8) },
  dividerLine: { width: wp(36), height: 1, backgroundColor: GOLD_BORDER },
  dividerDiamond: {
    width: wp(6),
    height: wp(6),
    backgroundColor: colors.secondary,
    transform: [{ rotate: '45deg' }],
  },
  duaa: {
    fontFamily: fonts.quran,
    fontSize: fp(27),
    lineHeight: fp(52),
    color: colors.primary,
    textAlign: 'center',
  },
  source: {
    backgroundColor: '#F3EAC9',
    borderRadius: wp(10),
    paddingVertical: wp(3),
    paddingHorizontal: wp(14),
    marginTop: wp(14),
  },
  sourceText: { fontFamily: fonts.uiMedium, fontSize: fp(10), lineHeight: fp(17), color: colors.slogan },

  infoCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(12),
    backgroundColor: colors.bgWhite,
    borderRadius: wp(16),
    borderWidth: 1,
    borderColor: colors.borderLight,
    padding: wp(12),
  },
  infoIcon: {
    width: wp(38),
    height: wp(38),
    borderRadius: wp(19),
    backgroundColor: '#EFE8D2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTexts: { flex: 1 },
  infoTitle: {
    alignSelf: 'stretch',
    textAlign: 'right',
    fontFamily: fonts.uiBold,
    fontSize: fp(13),
    lineHeight: fp(22),
    color: colors.textPrimary,
  },
  infoSubtitle: {
    alignSelf: 'stretch',
    textAlign: 'right',
    fontFamily: fonts.ui,
    fontSize: fp(11),
    lineHeight: fp(19),
    color: colors.textSecondary,
  },
});

export default DuaaScreen;
