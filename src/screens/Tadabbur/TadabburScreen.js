import React from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../../components/shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import FormHeader from '../../components/shared/FormHeader';
import LoadingView from '../../components/LoadingView';
import WideBackdrop from '../../components/shared/WideBackdrop';
import { QURAN_FONT } from '../../components/mutashabihat/palette';
import { Button, CREAM, GOLD_BORDER, OLIVE } from '../../components/tadabbur/ui';
import JournalItem from '../../components/tadabbur/JournalItem';
import TimeSheet from '../../components/tadabbur/TimeSheet';
import useTadabburDay from '../../hooks/useTadabburDay';
import useAmalReminder from '../../hooks/useAmalReminder';
import { markSeen } from '../../services/tadabburStore';
import { journalEntries } from '../../utils/tadabbur';

// تدبّر القرآن : آية اليوم, عمل اليوم et les dernières خواطر.
const TadabburScreen = ({ navigation }) => {
  const day = useTadabburDay();
  const reminder = useAmalReminder();

  if (!day.ready) return <LoadingView message="جارٍ التحميل..." />;

  const { texts, data, refOf, textOf, verse, action, empty } = day;
  const question = verse ? texts.questionOf(verse.rk) : '';
  const entries = journalEntries(data).map(e => ({ ...e, rk: texts.toRiwaya(e.hk) })).filter(e => e.rk);
  const openMeaning = (rk, tab) => navigation.navigate('Meaning', { key: rk, tab });

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <WideBackdrop />
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader title="تدبّر القرآن" subtitle="آية وعمل من حفظك كل يوم" onBack={() => navigation.goBack()} />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={[styles.card, styles.padded]}>
            <View style={styles.titleRow}>
              <Icon name="book-open" size={wp(20)} color="#B08A2E" />
              <Text style={styles.title}>تدبّر اليوم</Text>
              {verse ? <Text style={styles.sub} numberOfLines={1}>{`${refOf(verse.rk)} · من حفظك`}</Text> : null}
            </View>
            {empty || !verse ? (
              <>
                <Text style={styles.emptyText}>حدّد ما تحفظه من القرآن، لتصلك كل يوم آية من حفظك تتدبّرها وتعمل بها.</Text>
                <View style={styles.row}>
                  <Button label="حدّد نطاق حفظي" icon="layers" onPress={() => navigation.navigate('MemorizationScope')} />
                </View>
              </>
            ) : (
              <>
                <TouchableOpacity onPress={() => openMeaning(verse.rk)} activeOpacity={0.8}>
                  <Text style={styles.verse} numberOfLines={5}>{textOf(verse.rk)}</Text>
                </TouchableOpacity>
                {question ? (
                  <TouchableOpacity style={styles.question} onPress={() => openMeaning(verse.rk, 'waqfa')} activeOpacity={0.8}>
                    <Text style={styles.questionLabel}>سؤال اليوم</Text>
                    <Text style={styles.questionText}>{question}</Text>
                  </TouchableOpacity>
                ) : null}
                <View style={styles.row}>
                  <Button label="تدبّر" flex={1.6} onPress={() => openMeaning(verse.rk)} />
                  <Button
                    label={verse.done ? 'تأمّلتها' : 'تأمّلت'}
                    icon={verse.done ? 'check' : undefined}
                    secondary
                    onPress={() => markSeen(verse.hk, !verse.done)}
                  />
                </View>
              </>
            )}
          </View>

          {action ? (
            <View style={styles.card}>
              <TouchableOpacity style={styles.amal} onPress={() => navigation.navigate('Amal')} activeOpacity={0.8}>
                <View style={[styles.iconBox, action.done && styles.iconDone]}>
                  <Icon name="check" size={wp(21)} color={action.done ? colors.goldButton : colors.primary} strokeWidth={2.4} />
                </View>
                <View style={styles.flex}>
                  <View style={styles.titleRow}>
                    <Text style={styles.title}>عمل اليوم</Text>
                    <Text style={styles.sub} numberOfLines={1}>{refOf(action.rk)}</Text>
                  </View>
                  <Text style={styles.amalText} numberOfLines={3}>{action.text}</Text>
                </View>
                <Icon name="chevron-left" size={wp(19)} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.reminder} onPress={reminder.openSheet} activeOpacity={0.8}>
                <Icon name="bell" size={wp(19)} color={OLIVE} />
                <Text style={styles.reminderText} numberOfLines={1}>{reminder.on ? 'إشعار كل يوم' : 'ذكّرني بعمل كل يوم'}</Text>
                <Text style={styles.reminderValue}>{reminder.on ? reminder.time : 'اختر الوقت'}</Text>
                <Icon name="chevron-left" size={wp(17)} color={colors.primary} />
              </TouchableOpacity>
            </View>
          ) : null}

          {entries.length ? (
            <View style={[styles.card, styles.plain]}>
              <TouchableOpacity style={styles.journalHeader} onPress={() => navigation.navigate('TadabburJournal')} activeOpacity={0.8}>
                <Text style={styles.title}>تدبّراتي</Text>
                <Text style={styles.link}>{`الكل (${entries.length})`}</Text>
              </TouchableOpacity>
              {entries.slice(0, 2).map(e => (
                <JournalItem
                  key={e.key}
                  type={e.type}
                  at={e.at}
                  refText={refOf(e.rk)}
                  text={e.type === 'act' ? texts.actionById(e.id)?.text : e.text}
                  onPress={() => openMeaning(e.rk, e.type === 'act' ? 'amal' : undefined)}
                  style={styles.divider}
                />
              ))}
            </View>
          ) : null}
        </ScrollView>
      </View>
      <TimeSheet {...reminder.sheetProps} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  flex: { flex: 1 },
  content: { padding: wp(14), paddingBottom: wp(28), gap: wp(10) },
  card: { backgroundColor: colors.bgWhite, borderRadius: wp(20), borderWidth: 1.5, borderColor: GOLD_BORDER, overflow: 'hidden' },
  plain: { borderWidth: 1, borderColor: colors.borderLight },
  padded: { paddingTop: wp(8), paddingBottom: wp(12), paddingHorizontal: wp(13), gap: wp(8) },
  row: { flexDirection: 'row-reverse', gap: wp(8) },
  titleRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  title: { fontFamily: fonts.uiBold, fontSize: fp(17), lineHeight: fp(30), color: colors.textPrimary },
  sub: { flexShrink: 1, marginRight: 'auto', fontFamily: fonts.ui, fontSize: fp(13), lineHeight: fp(23), color: colors.textSecondary },
  emptyText: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(16), lineHeight: fp(28), color: colors.textPrimary },
  verse: {
    fontFamily: QURAN_FONT,
    paddingHorizontal: wp(4),
    fontSize: fp(23),
    lineHeight: fp(42),
    color: '#000',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  question: { backgroundColor: CREAM, borderRadius: wp(12), paddingVertical: wp(6), paddingHorizontal: wp(12) },
  questionLabel: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(12), lineHeight: fp(21), color: OLIVE },
  questionText: { textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.ui, fontSize: fp(16), lineHeight: fp(28), color: colors.textPrimary },

  amal: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(10), paddingVertical: wp(8), paddingHorizontal: wp(13) },
  iconBox: { width: wp(40), height: wp(40), borderRadius: wp(12), backgroundColor: '#EEF3EF', alignItems: 'center', justifyContent: 'center' },
  iconDone: { backgroundColor: colors.primary },
  amalText: { textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.ui, fontSize: fp(15), lineHeight: fp(26), color: colors.textPrimary },
  reminder: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(10),
    minHeight: wp(46),
    paddingHorizontal: wp(13),
    backgroundColor: CREAM,
    borderTopWidth: 1,
    borderTopColor: GOLD_BORDER,
  },
  reminderText: { flex: 1, textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(14), color: colors.textPrimary },
  reminderValue: { fontFamily: fonts.uiBold, fontSize: fp(13), color: colors.primary },

  journalHeader: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingVertical: wp(7), paddingHorizontal: wp(13) },
  link: { fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.primary },
  divider: { borderTopWidth: 1, borderTopColor: colors.borderLight },
});

export default TadabburScreen;
