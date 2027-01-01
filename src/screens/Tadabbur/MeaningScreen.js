import React, { useEffect, useRef, useState } from 'react';
import { View, TouchableOpacity, Pressable, ScrollView, KeyboardAvoidingView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, TextInput } from '../../components/shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import { QURAN_FONT } from '../../components/mutashabihat/palette';
import { Button, CREAM, GOLD_BORDER, OLIVE, SOURCES } from '../../components/tadabbur/ui';
import useTadabbur from '../../hooks/useTadabbur';
import useToday from '../../hooks/useToday';
import { chooseAction, markDone, markSeen, NOTE_MAX, saveNote } from '../../services/tadabburStore';
import { showMessage } from '../../utils/notify';

const Tab = ({ label, selected, onPress }) => (
  <TouchableOpacity
    style={[styles.tab, selected && styles.tabOn]}
    onPress={onPress}
    activeOpacity={0.8}
    accessibilityRole="tab"
    accessibilityState={{ selected }}
  >
    <Text style={[styles.tabText, selected && styles.tabTextOn]}>{label}</Text>
  </TouchableOpacity>
);

// بطاقة المعنى : feuille ouverte par-dessus les tests, les résultats, أخطاؤك, المتشابهات et تدبّر القرآن.
// params : key = « s:a » dans la riwaya des tests ; tab = 'tafsir' | 'waqfa' | 'amal'.
const MeaningScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { key, tab: firstTab = 'tafsir' } = route.params;
  const tad = useTadabbur();
  const today = useToday();
  const [tab, setTab] = useState(firstTab);
  const [word, setWord] = useState(null);
  const [draft, setDraft] = useState(null); // null tant que l'utilisateur n'a rien écrit
  const [actionId, setActionId] = useState(null);

  const close = () => navigation.goBack();
  const hk = tad.texts?.toHafs(key) ?? null;

  // Une خاطرة écrite puis fermée sans toucher le bouton est gardée.
  const unsaved = useRef(null);
  unsaved.current = draft !== null && hk ? { hk, text: draft } : null;
  useEffect(() => () => {
    if (unsaved.current) saveNote(unsaved.current.hk, unsaved.current.text);
  }, []);

  if (tad.loading || !hk) {
    return (
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="إغلاق" />
      </View>
    );
  }

  const { texts, data } = tad;
  const words = texts.wordsOf(key);
  const waqfat = texts.waqfatOf(key);
  const actions = texts.actionsOf(key);
  const tabs = [
    { value: 'tafsir', label: 'المعنى' },
    waqfat.length ? { value: 'waqfa', label: 'وقفة' } : null,
    actions.length ? { value: 'amal', label: 'عمل' } : null,
  ].filter(Boolean);
  const current = tabs.some(t => t.value === tab) ? tab : 'tafsir';
  const action = actions.find(a => a.id === actionId) ?? actions.find(a => a.id === data.plan[today]) ?? actions[0];
  const picked = word !== null ? words[word] : null;
  const note = draft ?? data.notes[hk]?.text ?? '';
  const isSaved = note.trim() === (data.notes[hk]?.text ?? '');

  const save = () => {
    saveNote(hk, note);
    unsaved.current = null;
    setDraft(null);
    showMessage(note.trim() ? 'حُفظت الخاطرة في تدبّراتي' : 'حُذفت الخاطرة');
    close();
  };
  const reflect = () => { markSeen(hk); close(); };
  const takeAction = () => {
    chooseAction(action.id);
    showMessage('أصبح هذا عمل اليوم');
    close();
  };
  const doneAction = () => {
    markDone(action.id);
    showMessage('تقبّل الله منك');
    close();
  };

  return (
    <View style={styles.overlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="إغلاق" />
      <KeyboardAvoidingView style={styles.keyboard} behavior="padding" pointerEvents="box-none">
        <View style={[styles.sheet, { marginTop: insets.top + wp(28), paddingBottom: insets.bottom + wp(12) }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.ref} numberOfLines={1}>{tad.refOf(key)}</Text>
            <Text style={styles.where}>{`حزب ${tad.hizbOf(key) ?? '-'} · ص ${tad.pageOf(key) ?? '-'}`}</Text>
            <TouchableOpacity style={styles.close} onPress={close} activeOpacity={0.7} accessibilityLabel="إغلاق">
              <Icon name="close" size={wp(18)} color={colors.primary} strokeWidth={2.2} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.verseCard}>
              <Text style={styles.verse}>
                {words.map((w, i) => (
                  <React.Fragment key={i}>
                    {w.meaning ? (
                      <Text
                        style={[styles.word, i === word && styles.wordOn]}
                        onPress={() => setWord(i === word ? null : i)}
                        suppressHighlighting
                      >
                        {w.text}
                      </Text>
                    ) : w.text}
                    {i < words.length - 1 ? ' ' : ''}
                  </React.Fragment>
                ))}
              </Text>
              {words.some(w => w.meaning) ? (
                picked ? (
                  <View style={styles.gharib}>
                    <Text style={styles.gharibText}>
                      <Text style={styles.gharibWord}>{picked.text}</Text>
                      {`  ${picked.meaning}`}
                    </Text>
                    <Text style={styles.source}>{SOURCES.gharib}</Text>
                  </View>
                ) : (
                  <Text style={styles.source}>اضغط على كلمة ملوّنة لمعرفة معناها</Text>
                )
              ) : null}
            </View>

            {tabs.length > 1 ? (
              <View style={styles.tabs} accessibilityRole="tablist">
                {tabs.map(t => (
                  <Tab key={t.value} label={t.label} selected={t.value === current} onPress={() => setTab(t.value)} />
                ))}
              </View>
            ) : null}

            {current === 'tafsir' ? (
              <View style={styles.block}>
                <Text style={styles.body}>{texts.tafsirOf(key)}</Text>
                <Text style={styles.source}>{SOURCES.tafsir}</Text>
              </View>
            ) : null}

            {current === 'waqfa' ? (
              <View style={styles.block}>
                {waqfat.map((w, i) => (
                  <View key={w.id} style={[styles.block, i > 0 && styles.nextWaqfa]}>
                    <Text style={styles.quote}>{`﴿${w.quote}﴾`}</Text>
                    <Text style={styles.body}>{w.source ? `${w.text} [${w.source}]` : w.text}</Text>
                    {w.question ? (
                      <View style={styles.question}><Text style={styles.questionText}>{`السؤال: ${w.question}`}</Text></View>
                    ) : null}
                  </View>
                ))}
                <Text style={styles.source}>{SOURCES.waqfa}</Text>
              </View>
            ) : null}

            {current === 'amal' ? (
              <View style={styles.block}>
                {actions.map(a => {
                  const on = a.id === action.id;
                  return (
                    <TouchableOpacity
                      key={a.id}
                      style={[styles.action, on && actions.length > 1 && styles.actionOn]}
                      onPress={() => setActionId(a.id)}
                      disabled={actions.length < 2}
                      activeOpacity={0.8}
                      accessibilityState={{ selected: on }}
                    >
                      <Icon name="check" size={wp(21)} color={on ? colors.primary : colors.borderLight} strokeWidth={2.2} />
                      <Text style={styles.actionText}>{a.text}</Text>
                    </TouchableOpacity>
                  );
                })}
                <Text style={styles.source}>{SOURCES.amal}</Text>
              </View>
            ) : null}
          </ScrollView>

          {current === 'amal' ? (
            <View style={styles.row}>
              <Button
                label={action.id === data.plan[today] ? 'هذا عمل اليوم' : 'سأعمل بها'}
                disabled={action.id === data.plan[today]}
                flex={1.6}
                onPress={takeAction}
              />
              <Button label="عملتُ بها" secondary onPress={doneAction} />
            </View>
          ) : (
            <>
              <View style={styles.noteCard}>
                <Text style={styles.noteLabel}>خاطرتي</Text>
                <TextInput
                  style={styles.noteInput}
                  value={note}
                  onChangeText={setDraft}
                  placeholder="سطر واحد يكفي…"
                  placeholderTextColor="#A89F86"
                  multiline
                  maxLength={NOTE_MAX}
                  textAlign="right"
                />
              </View>
              <View style={styles.row}>
                <Button label="احفظ الخاطرة" flex={1.6} disabled={isSaved} onPress={save} />
                <Button label="تأمّلت فقط" secondary onPress={reflect} />
              </View>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
  keyboard: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    flexShrink: 1,
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    backgroundColor: colors.bgLight,
    borderTopLeftRadius: wp(22),
    borderTopRightRadius: wp(22),
    paddingHorizontal: wp(15),
    paddingTop: wp(8),
    gap: wp(9),
  },
  handle: { alignSelf: 'center', width: wp(44), height: wp(5), borderRadius: wp(3), backgroundColor: '#D6D0BE' },
  header: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  ref: { flexShrink: 1, fontFamily: fonts.uiBold, fontSize: fp(18), lineHeight: fp(32), color: colors.textPrimary },
  where: { fontFamily: fonts.ui, fontSize: fp(12), lineHeight: fp(21), color: colors.textSecondary },
  close: {
    marginRight: 'auto',
    width: wp(42),
    height: wp(42),
    borderRadius: wp(12),
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.bgWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { gap: wp(9), paddingBottom: wp(4) },
  row: { flexDirection: 'row-reverse', gap: wp(8) },
  block: { gap: wp(7) },

  verseCard: { backgroundColor: colors.bgWhite, borderRadius: wp(16), borderWidth: 1, borderColor: colors.borderLight, paddingVertical: wp(8), paddingHorizontal: wp(10), gap: wp(4) },
  verse: { fontFamily: QURAN_FONT, paddingHorizontal: wp(4), fontSize: fp(22), lineHeight: fp(42), color: '#000', textAlign: 'right', writingDirection: 'rtl' },
  word: { color: '#7A4E00', backgroundColor: '#FBF3D9' },
  wordOn: { backgroundColor: '#F3D98B' },
  gharib: { backgroundColor: CREAM, borderRadius: wp(12), borderWidth: 1, borderColor: GOLD_BORDER, paddingVertical: wp(5), paddingHorizontal: wp(10) },
  gharibWord: { fontFamily: QURAN_FONT, fontSize: fp(19), color: OLIVE },
  gharibText: { textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.ui, fontSize: fp(15), lineHeight: fp(32), color: colors.textPrimary },
  source: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(12), lineHeight: fp(21), color: colors.textSecondary },

  tabs: { flexDirection: 'row-reverse', gap: wp(6), backgroundColor: '#EDE8DA', borderRadius: wp(12), padding: wp(4) },
  tab: { flex: 1, minHeight: wp(40), borderRadius: wp(9), alignItems: 'center', justifyContent: 'center' },
  tabOn: { backgroundColor: colors.primary },
  tabText: { fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.primary },
  tabTextOn: { color: colors.textLight },

  body: { textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.ui, fontSize: fp(16), lineHeight: fp(29), color: colors.textPrimary },
  quote: { fontFamily: QURAN_FONT, paddingHorizontal: wp(4), fontSize: fp(19), lineHeight: fp(36), color: OLIVE, textAlign: 'right', writingDirection: 'rtl' },
  nextWaqfa: { borderTopWidth: 1, borderTopColor: GOLD_BORDER, paddingTop: wp(7) },
  question: { backgroundColor: colors.bgWhite, borderRadius: wp(12), borderWidth: 1, borderColor: colors.borderLight, paddingVertical: wp(7), paddingHorizontal: wp(11) },
  questionText: { textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.uiMedium, fontSize: fp(15), lineHeight: fp(26), color: colors.textPrimary },
  action: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: wp(9),
    backgroundColor: colors.bgWhite,
    borderRadius: wp(12),
    borderWidth: 1.5,
    borderColor: colors.borderLight,
    paddingVertical: wp(9),
    paddingHorizontal: wp(11),
  },
  actionOn: { borderColor: colors.primary },
  actionText: { flex: 1, textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.ui, fontSize: fp(16), lineHeight: fp(28), color: colors.textPrimary },

  noteCard: { backgroundColor: colors.bgWhite, borderRadius: wp(14), borderWidth: 1, borderColor: GOLD_BORDER, paddingTop: wp(6), paddingBottom: wp(4), paddingHorizontal: wp(12) },
  noteLabel: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(12), lineHeight: fp(21), color: OLIVE },
  noteInput: {
    maxHeight: wp(92),
    minHeight: wp(38),
    paddingVertical: wp(4),
    fontFamily: fonts.ui,
    fontSize: fp(15),
    color: colors.textPrimary,
    writingDirection: 'rtl',
    textAlignVertical: 'top',
  },
});

export default MeaningScreen;
