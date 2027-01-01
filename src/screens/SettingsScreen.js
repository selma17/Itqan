import React, { useState, useEffect } from 'react';
import { View, Switch, StyleSheet, StatusBar, ScrollView, Alert } from 'react-native';
import { Text } from '../components/shared/AppText';
import { SafeAreaView } from 'react-native-safe-area-context';
import homeColors from '../styles/homeColors';
import { wp, fp, CONTENT_MAX_WIDTH } from '../utils/responsive';
import { RIWAYAT, RIWAYAT_LIST } from '../data/riwayat';
import { useQuran } from '../context/QuranContext';
import {
  isRiwayaDownloaded, downloadRiwaya, deleteRiwaya,
  getRiwayaFileSize, getActiveTestRiwaya, setActiveTestRiwaya,
  getActiveMushafRiwaya, setActiveMushafRiwaya,
} from '../utils/riwayaManager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../services/storage';
import useAskFaultType from '../hooks/useAskFaultType';
import useReviewPace from '../hooks/useReviewPace';
import SegmentedControl from '../components/shared/SegmentedControl';
import { REVIEW_PACES, paceText } from '../utils/spacedRepetition';
import useScope from '../hooks/useScope';
import fonts from '../styles/typography';
import FormHeader from '../components/shared/FormHeader';
import FormCard from '../components/shared/FormCard';
import SettingsSection from '../components/settings/SettingsSection';
import RiwayaRow from '../components/settings/RiwayaRow';
import FontSizeCard from '../components/settings/FontSizeCard';
import RiwayaSheet from '../components/settings/RiwayaSheet';
import RtlSwitch from '../components/shared/RtlSwitch';
import TimeSheet from '../components/tadabbur/TimeSheet';
import useAmalReminder from '../hooks/useAmalReminder';
import { Icon } from '../icones';
import WideBackdrop from '../components/shared/WideBackdrop';

const PREVIEW_VERSE = 'وَلَقَدْ يَسَّرْنَا اَ۬لْقُرْءَانَ لِلذِّكْرِ فَهَلْ مِن مُّدَّكِرٖۖ ١٧';

const FONT_STEPS = [
  { label: 'صغير',     size: 18 },
  { label: 'متوسط',    size: 22 },
  { label: 'كبير',     size: 26 },
  { label: 'كبير جداً', size: 30 },
];

// ══════════════════════════════════════════════════════════════════
const SettingsScreen = ({ navigation }) => {
  const { reloadRiwaya } = useQuran();
  const [fontStep, setFontStep] = useState(1);
  const [savedFontStep, setSavedFontStep] = useState(1);
  const [askFaultType, setAskFaultType] = useAskFaultType();
  const [reviewPace, setReviewPace] = useReviewPace();
  const scope = useScope();
  const reminder = useAmalReminder();

  // ── Riwaya state ──
  const [activeTestRiwaya,   setActiveTestRiwayaState]   = useState('qaloon');
  const [activeMushafRiwaya, setActiveMushafRiwayaState] = useState('hafs');
  const [downloadedMap, setDownloadedMap] = useState({}); // { id: bool }
  const [fileSizeMap,   setFileSizeMap]   = useState({}); // { id: '12.3' }
  const [modalVisible,  setModalVisible]  = useState(false);
  const [modalMode,     setModalMode]     = useState('test'); // 'test' | 'mushaf'
  const [downloading,   setDownloading]   = useState(null);  // riwayaId en cours
  const [downloadProgress, setDownloadProgress] = useState(0);

  // Charger état initial
  useEffect(() => {
    const init = async () => {
      try {
        const savedStep = await AsyncStorage.getItem(STORAGE_KEYS.VERSE_FONT_STEP);
        if (savedStep !== null) {
          setFontStep(Number(savedStep));
          setSavedFontStep(Number(savedStep));
        }
        const [testR, mushafR] = await Promise.all([
          getActiveTestRiwaya(),
          getActiveMushafRiwaya(),
        ]);
        setActiveTestRiwayaState(testR);
        setActiveMushafRiwayaState(mushafR);
        await refreshDownloadedMap();
      } catch (e) {
        console.warn('Settings init error:', e);
      }
    };
    init();
  }, []);

  const refreshDownloadedMap = async () => {
    const map = {};
    const sizeMap = {};
    for (const r of RIWAYAT_LIST) {
      map[r.id] = await isRiwayaDownloaded(r.id);
      if (map[r.id]) sizeMap[r.id] = await getRiwayaFileSize(r.id);
    }
    setDownloadedMap(map);
    setFileSizeMap(sizeMap);
  };

  const openModal = (mode) => {
    setModalMode(mode);
    setModalVisible(true);
  };

  const handleSelect = async (riwayaId) => {
    if (modalMode === 'test') {
      await setActiveTestRiwaya(riwayaId);
      setActiveTestRiwayaState(riwayaId);
    } else {
      await setActiveMushafRiwaya(riwayaId);
      setActiveMushafRiwayaState(riwayaId);
    }
    setModalVisible(false);
    await reloadRiwaya();
    // Si la riwaya n'a pas pu être chargée, le contexte est revenu à Qaloon.
    setActiveTestRiwayaState(await getActiveTestRiwaya());
    await refreshDownloadedMap();
  };

  const handleDownload = async (riwayaId) => {
    setDownloading(riwayaId);
    setDownloadProgress(0);
    const result = await downloadRiwaya(riwayaId, (p) => setDownloadProgress(p));
    setDownloading(null);
    if (result.success) {
      await refreshDownloadedMap();
      // Le fichier de la riwaya active a été remplacé : recharger les données.
      if (riwayaId === activeTestRiwaya) await reloadRiwaya();
    } else {
      Alert.alert('خطأ', 'فشل التحميل، تحقق من اتصالك بالإنترنت');
    }
  };

  const handleDelete = (riwayaId) => {
    const riwaya = RIWAYAT[riwayaId];
    Alert.alert(
      'حذف الرواية',
      `هل تريد حذف ${riwaya.nameAr}؟ ستحتاج لتحميلها مجدداً للاستخدام.`,
      [
        { text: 'إلغاء', style: 'cancel' },
        { text: 'حذف', style: 'destructive', onPress: async () => {
          try {
            // Le fichier est partagé : si la riwaya supprimée est active (tests ou
            // mushaf, quel que soit l'écran ouvert), revenir au défaut.
            const wasActiveTest = activeTestRiwaya === riwayaId;
            if (wasActiveTest) {
              await setActiveTestRiwaya('qaloon');
              setActiveTestRiwayaState('qaloon');
            }
            if (activeMushafRiwaya === riwayaId) {
              await setActiveMushafRiwaya('hafs');
              setActiveMushafRiwayaState('hafs');
            }
            await deleteRiwaya(riwayaId);
            await refreshDownloadedMap();
            if (wasActiveTest) await reloadRiwaya();
          } catch (e) {
            Alert.alert('خطأ', 'تعذّر حذف الرواية');
          }
        }},
      ]
    );
  };

  // Riwayat disponibles selon le mode
  const getModalRiwayat = () => {
    if (modalMode === 'test') {
      // Tests: qaloon bundlé, hafs/warsh/doori téléchargeables, aucun locked
      return RIWAYAT_LIST.map(r => ({
        ...r,
        locked: false,
        defaultBundled: r.id === 'qaloon',
      }));
    } else {
      // Mushaf: hafs bundlé, qaloon et warsh locked (soon), doori masqué
      return RIWAYAT_LIST
        .filter(r => r.id !== 'doori')
        .map(r => ({
          ...r,
          locked: r.id === 'warsh' || r.id === 'qaloon',
          defaultBundled: r.id === 'hafs',
        }));
    }
  };

  const handleBackToMain = () => {
    navigation.goBack();
  };

  const activeRiwaya = modalMode === 'test' ? activeTestRiwaya : activeMushafRiwaya;
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <WideBackdrop />
      <StatusBar barStyle="light-content" backgroundColor={homeColors.primaryDark} />

      <View style={styles.column}>
        <FormHeader title="الإعدادات" onBack={() => navigation.goBack()} />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >

        {/* ══ TEST ══ */}
        <SettingsSection title="الاختبار">
          <FormCard style={styles.switchCard}>
            <View style={styles.switchRow}>
              <View style={styles.switchTexts}>
                <Text style={styles.switchLabel}>اسألني عن نوع الخطأ أثناء الاختبار</Text>
                <Text style={styles.switchHint}>عند الضغط على « أخطأت »</Text>
              </View>
              <Switch
                value={askFaultType}
                onValueChange={setAskFaultType}
                trackColor={{ false: homeColors.borderLight, true: homeColors.primary }}
                thumbColor={askFaultType ? homeColors.goldButton : homeColors.bgWhite}
                // Sens RTL : le cercle passe à gauche quand l'option est activée.
                style={styles.switchRtl}
              />
            </View>
          </FormCard>
          <FormCard style={styles.paceCard}>
            <Text style={styles.switchLabel}>وتيرة المراجعة</Text>
            <SegmentedControl
              options={PACE_OPTIONS}
              value={reviewPace}
              onChange={setReviewPace}
            />
            <Text style={styles.switchHint}>
              {`تصبح الآية متقنة بعد ${paceText(reviewPace)}`}
            </Text>
          </FormCard>
        </SettingsSection>

        {/* ══ RIWAYA ══ */}
        <SettingsSection title="الرواية">
          <FormCard style={styles.rowsCard}>
            <RiwayaRow
              icon="clipboard-check"
              label="رواية الاختبارات"
              value={RIWAYAT[activeTestRiwaya]?.nameAr}
              onPress={() => openModal('test')}
            />
            <RiwayaRow
              icon="book-open"
              label="رواية العرض"
              value={RIWAYAT[activeMushafRiwaya]?.nameAr}
              onPress={() => openModal('mushaf')}
              last
            />
          </FormCard>
        </SettingsSection>

        <RiwayaSheet
          visible={modalVisible}
          title={modalMode === 'test' ? 'رواية الاختبارات' : 'رواية العرض'}
          riwayat={getModalRiwayat()}
          activeId={activeRiwaya}
          downloadedMap={downloadedMap}
          fileSizeMap={fileSizeMap}
          downloading={downloading}
          downloadProgress={downloadProgress}
          onSelect={handleSelect}
          onDownload={handleDownload}
          onDelete={handleDelete}
          onClose={() => setModalVisible(false)}
        />

        {/* ══ نطاق حفظي ══ */}
        <SettingsSection title="حفظي">
          <FormCard style={styles.rowsCard}>
            <RiwayaRow
              icon="layers"
              label="نطاق حفظي"
              value={scope.hizbs.length ? `${scope.hizbs.length} حزباً` : 'غير محدد'}
              onPress={() => navigation.navigate('MemorizationScope')}
              last
            />
          </FormCard>
        </SettingsSection>

        {/* ══ التدبّر ══ */}
        <SettingsSection title="التدبّر">
          <FormCard style={styles.rowsCard}>
            <View style={[styles.switchRow, styles.reminderRow]}>
              <View style={styles.reminderIcon}><Icon name="bell" size={wp(18)} color={homeColors.primary} /></View>
              <View style={styles.switchTexts}>
                <Text style={styles.reminderLabel}>إشعار «عمل اليوم»</Text>
                <Text style={styles.switchHint}>إشعار واحد كل يوم، بعمل من آية تحفظها</Text>
              </View>
              <RtlSwitch value={reminder.on} onValueChange={reminder.toggle} label="إشعار «عمل اليوم»" />
            </View>
            {reminder.on ? (
              <RiwayaRow icon="clock" label="وقت الإشعار" value={reminder.time} onPress={reminder.openSheet} />
            ) : null}
            <Text style={styles.reminderNote}>لا تذكير إن فاتك العمل. ويتوقف الإشعار إن لم تفتح التطبيق أسبوعاً.</Text>
          </FormCard>
        </SettingsSection>
        <TimeSheet {...reminder.sheetProps} />

        {/* ══ AFFICHAGE ══ */}
        <SettingsSection title="العرض">
          <FontSizeCard
            steps={FONT_STEPS}
            step={fontStep}
            onChange={setFontStep}
            showConfirm={fontStep !== savedFontStep}
            onConfirm={async () => {
              await AsyncStorage.setItem(STORAGE_KEYS.VERSE_FONT_STEP, String(fontStep));
              setSavedFontStep(fontStep);
            }}
            previewText={PREVIEW_VERSE}
          />
        </SettingsSection>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

// ══════════════════════════════════════════════════════════════════
const styles = StyleSheet.create({

  container: { flex: 1, backgroundColor: homeColors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  content: { padding: wp(16), paddingBottom: wp(32), gap: wp(14) },
  rowsCard: { padding: 0, overflow: 'hidden' },
  switchCard: { paddingVertical: wp(8) },
  paceCard: { paddingVertical: wp(10), gap: wp(8) },
  switchRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(10) },
  reminderRow: { paddingVertical: wp(9), paddingHorizontal: wp(12), borderBottomWidth: 1, borderBottomColor: homeColors.borderLight },
  reminderIcon: { width: wp(36), height: wp(36), borderRadius: wp(11), backgroundColor: '#EFE8D2', alignItems: 'center', justifyContent: 'center' },
  reminderLabel: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(13), lineHeight: fp(23), color: homeColors.textPrimary },
  reminderNote: { textAlign: 'right', paddingVertical: wp(8), paddingHorizontal: wp(12), fontFamily: fonts.ui, fontSize: fp(12), lineHeight: fp(21), color: homeColors.textSecondary },
  switchTexts: { flex: 1 },
  switchRtl: { transform: [{ scaleX: -1 }] },
  switchLabel: { textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(13), color: homeColors.textPrimary },
  switchHint: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(11), color: homeColors.textSecondary },
});

// وتيرة المراجعة, de la plus rapide à la plus solide.
const PACE_OPTIONS = Object.entries(REVIEW_PACES).map(([value, p]) => ({ value, label: p.label }));

export default SettingsScreen;
