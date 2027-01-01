import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Modal, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../shared/AppText';
import SegmentedControl from '../shared/SegmentedControl';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import { Button, GOLD_BORDER } from './ui';

const MINUTE_STEP = 5;
const HALVES = [{ value: 'am', label: 'صباحاً' }, { value: 'pm', label: 'مساءً' }];

const Stepper = ({ label, value, onPlus, onMinus }) => (
  <View style={styles.stepper}>
    <TouchableOpacity style={styles.step} onPress={onPlus} activeOpacity={0.7} accessibilityLabel={`زيادة ${label}`}>
      <Icon name="plus" size={wp(20)} color={colors.textPrimary} strokeWidth={2.4} />
    </TouchableOpacity>
    <Text style={styles.value}>{value}</Text>
    <TouchableOpacity style={styles.step} onPress={onMinus} activeOpacity={0.7} accessibilityLabel={`إنقاص ${label}`}>
      <View style={styles.minus} />
    </TouchableOpacity>
    <Text style={styles.stepLabel}>{label}</Text>
  </View>
);

// Choix de l'heure du « إشعار عمل اليوم ». Aucune heure n'est retenue sans l'utilisateur :
// la feuille s'ouvre sur l'heure déjà choisie, ou sur l'heure actuelle la première fois.
const TimeSheet = ({ visible, reminder, onConfirm, onClose }) => {
  const insets = useSafeAreaInsets();
  const [time, setTime] = useState({ h: 0, m: 0 });
  const chosen = reminder?.h != null;

  useEffect(() => {
    if (!visible) return;
    const now = new Date();
    setTime(chosen
      ? { h: reminder.h, m: reminder.m }
      : { h: now.getHours(), m: Math.floor(now.getMinutes() / MINUTE_STEP) * MINUTE_STEP });
  }, [visible]);

  // L'heure tourne sur 12 sans changer صباحاً / مساءً.
  const half = time.h < 12 ? 'am' : 'pm';
  const moveHour = (d) => setTime(t => ({ ...t, h: ((t.h % 12) + d + 12) % 12 + (t.h < 12 ? 0 : 12) }));
  const moveMinute = (d) => setTime(t => ({ ...t, m: (t.m + d + 60) % 60 }));
  const setHalf = (v) => setTime(t => ({ ...t, h: (t.h % 12) + (v === 'pm' ? 12 : 0) }));

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="إغلاق" />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + wp(16) }]}>
          <View style={styles.handle} />
          <View>
            <Text style={styles.title}>متى يصلك «عمل اليوم»؟</Text>
            <Text style={styles.text}>إشعار واحد كل يوم في هذا الوقت، بعمل من آية تحفظها.</Text>
          </View>
          <View style={styles.row}>
            <Stepper label="الساعة" value={time.h % 12 || 12} onPlus={() => moveHour(1)} onMinus={() => moveHour(-1)} />
            <Stepper
              label="الدقيقة"
              value={String(time.m).padStart(2, '0')}
              onPlus={() => moveMinute(MINUTE_STEP)}
              onMinus={() => moveMinute(-MINUTE_STEP)}
            />
          </View>
          <SegmentedControl options={HALVES} value={half} onChange={setHalf} />
          <View style={styles.row}>
            <Button label={reminder?.on ? 'حفظ الوقت' : 'فعّل الإشعار'} flex={1.6} onPress={() => onConfirm(time.h, time.m)} />
            <Button label={reminder?.on ? 'إلغاء' : 'لاحقاً'} secondary onPress={onClose} />
          </View>
          <Text style={styles.hint}>يمكنك تغيير الوقت أو إيقاف الإشعار من الإعدادات</Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    backgroundColor: '#FFFDF6',
    borderTopLeftRadius: wp(24),
    borderTopRightRadius: wp(24),
    paddingHorizontal: wp(16),
    paddingTop: wp(10),
    gap: wp(12),
  },
  handle: { alignSelf: 'center', width: wp(44), height: wp(5), borderRadius: wp(3), backgroundColor: '#D9CFB0' },
  title: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(19), lineHeight: fp(34), color: colors.textPrimary },
  text: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(14), lineHeight: fp(24), color: colors.textSecondary },
  row: { flexDirection: 'row-reverse', gap: wp(10) },
  stepper: {
    flex: 1,
    backgroundColor: colors.bgWhite,
    borderWidth: 1,
    borderColor: GOLD_BORDER,
    borderRadius: wp(16),
    padding: wp(6),
  },
  step: { height: wp(44), borderRadius: wp(11), backgroundColor: '#F3EAC9', alignItems: 'center', justifyContent: 'center' },
  minus: { width: wp(16), height: wp(2.4), borderRadius: 2, backgroundColor: colors.textPrimary },
  value: { textAlign: 'center', fontFamily: fonts.uiBold, fontSize: fp(36), lineHeight: fp(62), color: colors.textPrimary },
  stepLabel: { textAlign: 'center', fontFamily: fonts.ui, fontSize: fp(13), lineHeight: fp(26), color: colors.textSecondary },
  hint: { textAlign: 'center', fontFamily: fonts.ui, fontSize: fp(13), lineHeight: fp(23), color: colors.textSecondary },
});

export default TimeSheet;
