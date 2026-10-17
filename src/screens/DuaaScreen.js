import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import colors from '../styles/homeColors';
import fonts from '../styles/typography';
import { wp, fp } from '../utils/responsive';
import { useQuran } from '../context/QuranContext';
import FormScreenLayout from '../components/shared/FormScreenLayout';

const DUAA_LINES = [
  'رَبِّ اشْرَحْ لِي صَدْرِي',
  'وَيَسِّرْ لِي أَمْرِي',
  'وَاحْلُلْ عُقْدَةً مِنْ لِسَانِي يَفْقَهُوا قَوْلِي',
];

// Fond dégradé doux, du haut (doré clair) vers le bas (crème).
const CardGradient = ({ width, height }) => {
  if (!width || !height) return null;
  return (
    <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
      <Defs>
        <LinearGradient id="cardBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F1DFA6" />
          <Stop offset="0.5" stopColor="#F9F0D2" />
          <Stop offset="1" stopColor="#FFFDF6" />
        </LinearGradient>
      </Defs>
      <Rect width={width} height={height} fill="url(#cardBg)" />
    </Svg>
  );
};

const OrnamentDivider = () => (
  <View style={styles.divider}>
    <View style={styles.dividerLine} />
    <View style={styles.dividerDiamond} />
    <View style={styles.dividerLine} />
  </View>
);

const InfoCell = ({ label, value }) => (
  <View style={styles.cell}>
    <Text style={styles.cellLabel}>{label}</Text>
    <Text style={styles.cellValue} numberOfLines={2}>{value}</Text>
  </View>
);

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
    showSurahName
  } = route.params;
  const [cardSize, setCardSize] = useState({ width: 0, height: 0 });
  if (!quranData) return null;

  const handleReady = () => {
    // Vérifier si c'est un test personnalisé (CustomTest) ou un test standard
    if (sourceType) {
      // Navigation vers CustomTest avec tous les paramètres
      navigation.navigate('CustomTest', {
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
      // Navigation vers Test standard (ancien comportement)
      navigation.navigate('Test', {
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

  const getTestInfo = () => {
    // Pour les tests personnalisés
    if (sourceType) {
      if (sourceType === 'surahs') {
        if (selectedSurahs && selectedSurahs.length === 1) {
          // Trouver le nom de la sourate
          const surah = quranData.surahs.find(s => s.number === selectedSurahs[0]);
          return surah ? `سورة ${surah.name}` : `السورة رقم ${selectedSurahs[0]}`;
        } else if (selectedSurahs && selectedSurahs.length > 1) {
          // Récupérer les noms des sourates sélectionnées
          const surahNames = selectedSurahs
            .sort((a, b) => a - b) // Trier par ordre numérique
            .map(surahNum => {
              const surah = quranData.surahs.find(s => s.number === surahNum);
              return surah ? surah.name : `سورة ${surahNum}`;
            });
          
          // Afficher les noms séparés par "، "
          return `سور : ${surahNames.join(' - ')}`;
        }
        return "لم يتم اختيار سور";
      } else if (sourceType === 'pages') {
        const totalPages = pageRanges?.reduce((sum, range) => {
          return sum + (parseInt(range.to) - parseInt(range.from) + 1);
        }, 0) || 0;
        return `${totalPages} صفحة`;
      } else if (sourceType === 'hizbs') {
        if (selectedHizbs && selectedHizbs.length === 1) {
          return `الحزب رقم ${selectedHizbs[0]}`;
        }
        return `${selectedHizbs?.length || 0} أحزاب`;
      }
    }
    
    // Pour les tests standards (ancien comportement)
    if (testType === 'surah') {
      const surah = quranData.surahs.find(s => s.number === surahNumber);
      return surah ? surah.name : `السورة رقم ${surahNumber}`;
    } else if (testType === 'Hizb') {
      return `الحزب رقم ${hizbNumber}`;
    } 
    else if (testType === 'GeneralPart') {
      return partLabel || 'جزء من القرآن';
    }else {
      return `الصفحات ${pageFrom} - ${pageTo}`;
    } 
  };

  const orderMode = sourceType ? mode : selectionMode;
  const orderLabel = orderMode === 'sequential' ? 'متسلسل' : 'عشوائي';

  return (
    <FormScreenLayout
      title="قبل البدء"
      subtitle="اختبر القرآن الكريم"
      onBack={() => navigation.goBack()}
      onStart={handleReady}
      startLabel="آمين، لنبدأ"
      overlap={wp(44)}
    >
      <View style={styles.card} onLayout={(e) => setCardSize(e.nativeEvent.layout)}>
        <CardGradient width={cardSize.width} height={cardSize.height} />

        <View>
          <View style={styles.band}>
            <View style={styles.tag}>
              <View style={styles.tagDot} />
              <Text style={styles.tagText}>دعاء قبل الاختبار</Text>
            </View>
            <View style={styles.source}>
              <Text style={styles.sourceText}>طه • ٢٥-٢٨</Text>
            </View>
          </View>
          <Text style={styles.bismillah}>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</Text>
        </View>

        <View style={styles.body}>
          {DUAA_LINES.map((line, i) => (
            <React.Fragment key={line}>
              {i > 0 && <OrnamentDivider />}
              <Text style={styles.duaaText}>{line}</Text>
            </React.Fragment>
          ))}
        </View>
      </View>

      <View style={styles.cells}>
        <InfoCell label="النطاق" value={getTestInfo()} />
        <InfoCell label="النمط" value={orderLabel} />
        <InfoCell label="الأسئلة" value={questionCount ? String(questionCount) : 'غير محدد'} />
      </View>
    </FormScreenLayout>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFDF6',
    borderRadius: wp(22),
    borderWidth: 1.5,
    borderColor: '#E3D193',
    overflow: 'hidden',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 8,
  },
  band: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: wp(14),
    paddingHorizontal: wp(14),
  },
  tag: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(6) },
  tagDot: {
    width: wp(7),
    height: wp(7),
    backgroundColor: colors.secondary,
    transform: [{ rotate: '45deg' }],
  },
  tagText: { fontFamily: fonts.uiBold, fontSize: fp(11), color: colors.slogan },
  source: {
    backgroundColor: 'rgba(255,255,255,0.65)',
    borderRadius: wp(8),
    paddingVertical: wp(2),
    paddingHorizontal: wp(8),
  },
  sourceText: { fontFamily: fonts.uiMedium, fontSize: fp(10), color: colors.slogan },
  bismillah: {
    fontFamily: fonts.quran,
    fontSize: fp(17),
    lineHeight: fp(32),
    color: colors.slogan,
    textAlign: 'center',
    paddingTop: wp(18),
    paddingBottom: wp(10),
  },
  body: { paddingHorizontal: wp(14), paddingBottom: wp(30), paddingTop: wp(20) },
  duaaText: {
    fontFamily: fonts.quranBold,
    fontSize: fp(24),
    lineHeight: fp(44),
    color: colors.primary,
    textAlign: 'center',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(8),
    marginVertical: wp(8),
    paddingHorizontal: wp(24),
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E3D193' },
  dividerDiamond: {
    width: wp(7),
    height: wp(7),
    backgroundColor: colors.secondary,
    transform: [{ rotate: '45deg' }],
  },
  cells: { flexDirection: 'row-reverse', gap: wp(8) },
  cell: {
    flex: 1,
    backgroundColor: colors.bgWhite,
    borderRadius: wp(14),
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingVertical: wp(8),
    paddingHorizontal: wp(10),
    alignItems: 'flex-end',
  },
  cellLabel: { fontFamily: fonts.ui, fontSize: fp(10), color: colors.textSecondary },
  cellValue: {
    fontFamily: fonts.uiBold,
    fontSize: fp(13),
    color: colors.textPrimary,
    textAlign: 'right',
    marginTop: wp(2),
  },
});

export default DuaaScreen;
