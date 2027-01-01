import React from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../../components/shared/AppText';
import RtlSwitch from '../../components/shared/RtlSwitch';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import FormHeader from '../../components/shared/FormHeader';
import LoadingView from '../../components/LoadingView';
import WideBackdrop from '../../components/shared/WideBackdrop';
import { QURAN_FONT } from '../../components/mutashabihat/palette';
import { Button, CREAM, GOLD_BORDER, OLIVE, SOURCES } from '../../components/tadabbur/ui';
import TimeSheet from '../../components/tadabbur/TimeSheet';
import useTadabburDay from '../../hooks/useTadabburDay';
import useAmalReminder from '../../hooks/useAmalReminder';
import { markDone } from '../../services/tadabburStore';
import { actsText, actsThisMonth } from '../../utils/tadabbur';

// عمل اليوم. params.id : action d'une notification (elle peut dater d'hier) ;
// sans id, l'action du jour.
const AmalScreen = ({ navigation, route }) => {
  const day = useTadabburDay();
  const reminder = useAmalReminder();
  if (!day.ready) return <LoadingView message="جارٍ التحميل..." />;

  const { texts, data, today, refOf, textOf, hizbOf } = day;
  const asked = route.params?.id ? texts.actionById(route.params.id) : null;
  const action = asked
    ? { ...asked, rk: texts.toRiwaya(asked.hk), done: !!data.acts[asked.id]?.[today] }
    : day.action;
  if (!action?.rk) return <LoadingView spinner={false} message="حدّد نطاق حفظك ليصلك عمل كل يوم" />;

  const change = () => {
    navigation.setParams({ id: undefined });
    day.change();
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <WideBackdrop />
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader
          title="عمل اليوم"
          subtitle={`${refOf(action.rk)} · الحزب ${hizbOf(action.rk) ?? '-'} · من حفظك`}
          onBack={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Main'))}
        />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}><Text style={styles.verse}>{textOf(action.rk)}</Text></View>

          <View style={styles.action}>
            <Icon name="check" size={wp(23)} color={OLIVE} strokeWidth={2} />
            <View style={styles.flex}>
              <Text style={styles.actionText}>{action.text}</Text>
              <Text style={styles.source}>{SOURCES.amal}</Text>
            </View>
          </View>

          {action.done ? (
            <View style={styles.done}>
              <Text style={styles.doneText}>{`تقبّل الله منك · ${actsText(actsThisMonth(data, today))}`}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('Meaning', { key: action.rk })}
            activeOpacity={0.8}
          >
            <View style={styles.meaningHeader}>
              <Text style={styles.meaningTitle}>المعنى</Text>
              <Icon name="chevron-left" size={wp(16)} color={OLIVE} />
            </View>
            <Text style={styles.meaning} numberOfLines={5}>{texts.tafsirOf(action.rk)}</Text>
            <Text style={styles.source}>{SOURCES.tafsirShort}</Text>
          </TouchableOpacity>
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.reminder}>
            <TouchableOpacity style={styles.reminderTexts} onPress={reminder.openSheet} activeOpacity={0.7}>
              <Text style={styles.reminderLabel}>إشعار «عمل اليوم»</Text>
              <Text style={styles.reminderTime}>{reminder.on ? reminder.time : 'اختر الوقت'}</Text>
            </TouchableOpacity>
            <RtlSwitch value={reminder.on} onValueChange={reminder.toggle} label="إشعار «عمل اليوم»" />
          </View>
          <View style={styles.row}>
            <Button
              label="عملتُ بها"
              icon={action.done ? 'check' : undefined}
              done={action.done}
              flex={1.6}
              onPress={() => markDone(action.id, !action.done)}
            />
            <Button label="غيّر العمل" secondary disabled={action.done} onPress={change} />
          </View>
        </View>
      </View>
      <TimeSheet {...reminder.sheetProps} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  flex: { flex: 1 },
  content: { padding: wp(14), paddingBottom: wp(16), gap: wp(10) },
  card: { backgroundColor: colors.bgWhite, borderRadius: wp(16), borderWidth: 1, borderColor: colors.borderLight, paddingVertical: wp(8), paddingHorizontal: wp(12) },
  verse: { fontFamily: QURAN_FONT, paddingHorizontal: wp(4), fontSize: fp(23), lineHeight: fp(42), color: '#000', textAlign: 'right', writingDirection: 'rtl' },
  action: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: wp(10),
    backgroundColor: CREAM,
    borderRadius: wp(16),
    borderWidth: 1.5,
    borderColor: GOLD_BORDER,
    paddingVertical: wp(10),
    paddingHorizontal: wp(13),
  },
  actionText: { textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.uiMedium, fontSize: fp(18), lineHeight: fp(32), color: colors.textPrimary },
  source: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(12), lineHeight: fp(21), color: colors.textSecondary },
  done: { backgroundColor: '#DCEFE5', borderRadius: wp(14), paddingVertical: wp(9), paddingHorizontal: wp(13) },
  doneText: { textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(14), lineHeight: fp(25), color: '#1E5E47' },
  meaningHeader: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  meaningTitle: { fontFamily: fonts.uiBold, fontSize: fp(13), lineHeight: fp(23), color: OLIVE },
  meaning: { textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.ui, fontSize: fp(16), lineHeight: fp(28), color: colors.textPrimary },

  footer: { paddingHorizontal: wp(14), paddingBottom: wp(12), gap: wp(10) },
  row: { flexDirection: 'row-reverse', gap: wp(10) },
  reminder: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(10),
    minHeight: wp(50),
    paddingHorizontal: wp(13),
    backgroundColor: colors.bgWhite,
    borderRadius: wp(14),
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  reminderTexts: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: wp(10), paddingVertical: wp(6) },
  reminderLabel: { flex: 1, textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(14), lineHeight: fp(25), color: colors.textPrimary },
  reminderTime: { fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.primary },
});

export default AmalScreen;
