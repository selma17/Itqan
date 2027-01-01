import React, { useRef, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, Linking, StyleSheet, KeyboardAvoidingView } from 'react-native';
import { Text, TextInput } from '../../components/shared/AppText';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { Icon } from '../../icones';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import FormHeader from '../../components/shared/FormHeader';
import LoadingView from '../../components/LoadingView';
import VerseDiff from '../../components/mutashabihat/VerseDiff';
import { verseColor, QURAN_FONT } from '../../components/mutashabihat/palette';
import useMutashabihat from '../../hooks/useMutashabihat';
import useVerseFontSize from '../../hooks/useVerseFontSize';
import { keyWord, tailOf, branchesOf, diffKind } from '../../utils/mutashabihat';
import { kindOf, DIFF_LABELS } from '../../components/mutashabihat/kinds';
import { setNote, toggleStar } from '../../services/similarStore';
import { showMessage } from '../../utils/notify';
import { toDayKey } from '../../utils/dates';
import { groupRefs, dueLabel } from './helpers';
import useTadabbur from '../../hooks/useTadabbur';
import { SOURCES } from '../../components/tadabbur/ui';
import WideBackdrop from '../../components/shared/WideBackdrop';

// Formulaire de signalement d'erreur (le même que « الإبلاغ عن خطأ » de l'accueil).
const REPORT_URL = 'https://forms.gle/SFbAtd3WfLc2gCJDA';

// Carte de comparaison : آيات empilées, mots propres à chacune dans sa couleur,
// آية précédente sur demande, ضابطي, et accès au quiz.
const CompareScreen = ({ navigation, route }) => {
  const sim = useMutashabihat();
  const fontSize = useVerseFontSize();
  const [showPrev, setShowPrev] = useState(false);
  // « المعنى » : extrait du تفسير sous chaque آية ; les textes ne sont chargés qu'à la demande.
  const [showMeaning, setShowMeaning] = useState(false);
  const tad = useTadabbur(showMeaning);
  // Types بداية / خاتمة : vue en branches par défaut, آيات complètes sur demande.
  const [full, setFull] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const scrollRef = useRef(null);
  const id = route.params?.id;
  const group = sim.index?.byId[id];

  if (sim.loading) return <LoadingView message="جارٍ التحميل..." />;
  if (!group) return <LoadingView spinner={false} message="هذه المجموعة غير موجودة في هذه الرواية" />;

  // Le quiz n'est proposé que si au moins une آية du groupe donne une question.
  const quizzable = sim.quizzable(group);
  const entry = sim.data.groups[id] || null;
  const note = sim.data.notes[id] || '';
  const marked = sim.markedOf(group);
  const due = dueLabel(entry, toDayKey());
  const kind = kindOf(group.kind);
  const repeat = group.kind === 'r';
  const tree = repeat ? null : branchesOf(marked, group.kind);
  const showTree = !!tree && !full;
  const diff = group.kind === 'm' ? DIFF_LABELS[diffKind(marked)] : null;
  const count = group.verses.length === 2 ? 'موضعان' : `${group.verses.length} مواضع`;
  const refOf = (key) => {
    const [s, a] = key.split(':').map(Number);
    return `${sim.surahName(s)} ${a}`;
  };

  const status = entry?.wrongCount
    ? (entry.wrongCount === 1 ? 'خلطت فيها مرة' : `خلطت فيها ${entry.wrongCount} مرات`) + (due ? ` · المراجعة: ${due.text}` : '')
    : entry?.starred ? `في متشابهاتي${due ? ` · المراجعة: ${due.text}` : ''}` : repeat ? '' : 'أضفها إلى متشابهاتي بالنجمة';
  const subtitle = status ? `${count} · ${status}` : count;
  const verseRef = (key) => `${refOf(key)} · الحزب ${sim.hizbOf(key) ?? '-'}`;

  // Confusions réelles enregistrées : « البقرة 48 ← الأعراف 141 ».
  const pairs = Object.entries(entry?.pairs || {})
    .map(([k, n]) => {
      const [from, to] = k.split('>');
      return { text: `${refOf(from)} ← ${refOf(to)}`, n };
    })
    .sort((a, b) => b.n - a.n);

  const meaningToggle = (
    <TouchableOpacity
      style={[styles.prevToggle, styles.half, showMeaning && styles.prevToggleOn]}
      onPress={() => setShowMeaning(m => !m)}
      activeOpacity={0.8}
      accessibilityState={{ expanded: showMeaning }}
    >
      <Icon name="book-open" size={wp(16)} color={showMeaning ? colors.goldButton : colors.primary} />
      <Text style={[styles.prevToggleText, showMeaning && styles.prevToggleTextOn]}>المعنى</Text>
    </TouchableOpacity>
  );
  // withRef : plusieurs آيات dans la même carte (vue en branches).
  const meaningOf = (key, withRef = false) => (showMeaning && tad.texts ? (
    <TouchableOpacity
      key={`m${key}`}
      style={styles.meaning}
      onPress={() => navigation.navigate('Meaning', { key })}
      activeOpacity={0.8}
    >
      <Text style={styles.meaningText} numberOfLines={4}>
        {withRef ? <Text style={styles.meaningRef}>{`${refOf(key)}: `}</Text> : null}
        {tad.texts.tafsirOf(key)}
      </Text>
    </TouchableOpacity>
  ) : null);

  const startEdit = () => { setDraft(note); setEditing(true); };
  const saveNote = () => { setNote(sim.riwaya, id, draft); setEditing(false); };

  const report = async () => {
    try {
      await Clipboard.setStringAsync(`المتشابهات (${sim.riwaya}): ${groupRefs(group, sim.surahName)}`);
      showMessage('نُسخت مراجع الآيات، الصقها في النموذج', { long: true });
    } catch {}
    Linking.openURL(REPORT_URL).catch(() => {});
  };

  const star = (
    <TouchableOpacity
      style={styles.starButton}
      onPress={() => toggleStar(sim.riwaya, id)}
      activeOpacity={0.7}
      accessibilityLabel={entry?.starred ? 'إزالة من متشابهاتي' : 'إضافة إلى متشابهاتي'}
    >
      <Icon name="star" size={wp(20)} color={entry?.starred ? colors.goldButton : colors.textLight} fill={entry?.starred ? colors.goldButton : 'none'} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <WideBackdrop />
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader
          title={kind.label}
          subtitle={subtitle}
          onBack={() => navigation.goBack()}
          rightSlot={repeat ? null : star}
        />

        {/* edge-to-edge : la fenêtre ne se redimensionne pas, on laisse la place du clavier
            et on fait défiler jusqu'à la zone ضابطي quand il s'ouvre. */}
        <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => { if (editing) scrollRef.current?.scrollToEnd({ animated: true }); }}
        >
          <View style={styles.toggles}>
            {tree ? (
              <TouchableOpacity style={[styles.prevToggle, styles.half]} onPress={() => setFull(f => !f)} activeOpacity={0.8}>
                <Icon name={full ? 'split' : 'book-open'} size={wp(16)} color={colors.primary} />
                <Text style={styles.prevToggleText}>{full ? 'عرض التفرّع' : 'الآيات كاملة'}</Text>
              </TouchableOpacity>
            ) : null}
            {!showTree && !repeat ? (
              <TouchableOpacity
                style={[styles.prevToggle, styles.half, showPrev && styles.prevToggleOn]}
                onPress={() => setShowPrev(p => !p)}
                activeOpacity={0.8}
              >
                <Icon name={showPrev ? 'eye-off' : 'eye'} size={wp(16)} color={showPrev ? colors.textLight : colors.primary} />
                <Text style={[styles.prevToggleText, showPrev && styles.prevToggleTextOn]}>الآية السابقة</Text>
              </TouchableOpacity>
            ) : null}
            {meaningToggle}
          </View>

          {showTree ? (
            <>
              <View style={styles.stemCard}>
                <Text style={styles.stemLabel}>{tree.fromEnd ? 'الخاتمة المشتركة' : 'البداية المشتركة'}</Text>
                <Text style={[styles.stemText, { fontSize, lineHeight: Math.round(fontSize * 1.9) }]}>
                  {tree.fromEnd ? `… ${tree.stem}` : `${tree.stem} …`}
                </Text>
              </View>
              <View style={styles.link}>
                <View style={styles.linkLine} />
                <Text style={styles.linkText}>
                  {tree.fromEnd ? 'وتبدأ الآية بـ' : group.kind === 'e' ? 'وتنتهي الآية بـ' : 'ثم تتفرّع إلى'}
                </Text>
              </View>
              {tree.branches.map((b, i) => {
                const c = verseColor(i);
                return (
                  <View key={b.keys.join('|')} style={[styles.branchCard, { borderColor: c.bg, borderRightColor: c.fg }]}>
                    <Text style={[styles.branchRefs, { color: c.fg }]}>{b.keys.map(verseRef).join('، ')}</Text>
                    <Text style={[styles.stemText, { fontSize, lineHeight: Math.round(fontSize * 1.9) }]}>
                      {tree.fromEnd ? null : <Text style={styles.ellipsis}>… </Text>}
                      <Text style={{ color: c.fg, backgroundColor: c.bg }}>{b.text || '—'}</Text>
                      {tree.fromEnd ? <Text style={styles.ellipsis}> …</Text> : null}
                    </Text>
                    {b.keys.map(k => meaningOf(k, b.keys.length > 1))}
                  </View>
                );
              })}
            </>
          ) : repeat ? (
            <>
              <View style={styles.stemCard}>
                <Text style={styles.stemLabel}>{`تتكرر هذه الآية ${group.verses.length} مرة`}</Text>
                <Text style={[styles.stemText, { fontSize, lineHeight: Math.round(fontSize * 1.9) }]}>
                  {sim.textOf(group.verses[0].key)}
                </Text>
                {meaningOf(group.verses[0].key)}
              </View>
              <View style={styles.refChips}>
                {group.verses.map(v => (
                  <View key={v.key} style={styles.refChip}>
                    <Text style={styles.refChipText}>{refOf(v.key)}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <>
            {group.verses.map((v, i) => {
              const c = verseColor(i);
              const m = marked[i];
              const word = m ? keyWord(m) : null;
              const prevText = v.a > 1 ? sim.textOf(`${v.s}:${v.a - 1}`) : '';
              const prev = prevText ? tailOf(prevText, 12) : null;
              return (
                <View key={v.key} style={[styles.verseCard, { borderColor: c.bg }]}>
                  <View style={styles.verseHeader}>
                    <View style={[styles.dot, { backgroundColor: c.fg }]} />
                    <Text style={styles.verseRef}>{`${sim.surahName(v.s)} · آية ${v.a}`}</Text>
                    <Text style={styles.verseWhere}>{`الحزب ${sim.hizbOf(v.key) ?? '-'}`}</Text>
                    {word ? (
                      <View style={[styles.keyPill, { backgroundColor: c.bg }]}>
                        <Text style={[styles.keyText, { color: c.fg }]} numberOfLines={1}>{word}</Text>
                      </View>
                    ) : null}
                  </View>
                  {showPrev && prev ? (
                    <Text style={styles.prev}>{prev.cut ? '… ' : ''}{prev.text}</Text>
                  ) : null}
                  {m ? <VerseDiff words={m.words} color={c} fontSize={fontSize} /> : null}
                  {meaningOf(v.key)}
                </View>
              );
            })}
              {diff ? (
                <View style={styles.diffCard}>
                  <Text style={styles.diffText}>
                    نوع الاختلاف: <Text style={[styles.diffValue, { color: kind.fg }]}>{diff}</Text>
                  </Text>
                </View>
              ) : null}
            </>
          )}

          {showMeaning && tad.texts ? (
            <Text style={styles.meaningSource}>{`${SOURCES.tafsirShort} · اضغط النص لتقرأه كاملاً`}</Text>
          ) : null}

          <View style={styles.noteCard}>
            <View style={styles.noteHeader}>
              <Text style={styles.noteTitle}>ضابطي</Text>
              {!editing ? (
                <TouchableOpacity onPress={startEdit} hitSlop={10} accessibilityLabel="تعديل الضابط">
                  <Text style={styles.noteEdit}>{note ? 'تعديل' : 'أضف'}</Text>
                </TouchableOpacity>
              ) : null}
            </View>
            {editing ? (
              <>
                <TextInput
                  style={styles.noteInput}
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="مثال: البقرة بلا واو، إبراهيم بالواو"
                  placeholderTextColor="#A89F86"
                  multiline
                  maxLength={300}
                  autoFocus
                  textAlign="right"
                  onFocus={() => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 300)}
                />
                <View style={styles.noteButtons}>
                  <TouchableOpacity style={styles.noteSave} onPress={saveNote} activeOpacity={0.85}>
                    <Text style={styles.noteSaveText}>حفظ</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.noteCancel} onPress={() => setEditing(false)} activeOpacity={0.8}>
                    <Text style={styles.noteCancelText}>إلغاء</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <Text style={note ? styles.noteText : styles.notePlaceholder}>
                {note || 'اكتب قاعدتك الخاصة للتمييز بين هذه الآيات، تظهر لك عند كل خطأ فيها.'}
              </Text>
            )}
          </View>

          {pairs.length ? (
            <View style={styles.pairsCard}>
              <Text style={styles.pairsTitle}>خلطت بين</Text>
              {pairs.map(p => (
                <Text key={p.text} style={styles.pairsText}>{p.text}{p.n > 1 ? `  (${p.n})` : ''}</Text>
              ))}
            </View>
          ) : null}

          <View style={styles.actions}>
            {/* Ouverte depuis un quiz (« قارن ») : pas de nouveau quiz, on y retourne. */}
            {quizzable && !route.params?.fromQuiz ? (
              <TouchableOpacity
                style={styles.primary}
                onPress={() => navigation.navigate('SimilarQuiz', { ids: [id], mode: 'group', from: 'compare' })}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryText}>اختبرني فيها</Text>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity style={styles.secondary} onPress={report} activeOpacity={0.8}>
              <Text style={styles.secondaryText}>أبلغ عن خطأ</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
};

const GOLD_BORDER = '#E3D193';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  flex: { flex: 1 },
  content: { padding: wp(12), paddingBottom: wp(28), gap: wp(8) },
  starButton: {
    width: wp(36),
    height: wp(36),
    borderRadius: wp(12),
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  toggles: { flexDirection: 'row-reverse', gap: wp(8) },
  half: { flex: 1 },
  prevToggle: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(8),
    minHeight: wp(36),
    borderRadius: wp(12),
    borderWidth: 1,
    borderColor: GOLD_BORDER,
    backgroundColor: colors.bgWhite,
  },
  prevToggleOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  prevToggleText: { fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.primary },
  prevToggleTextOn: { color: colors.textLight },

  verseCard: {
    backgroundColor: colors.bgWhite,
    borderRadius: wp(14),
    borderWidth: 1.5,
    paddingTop: wp(8),
    paddingBottom: wp(10),
    paddingHorizontal: wp(12),
    gap: wp(4),
  },
  verseHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  dot: { width: wp(10), height: wp(10), borderRadius: wp(5) },
  verseRef: { fontFamily: fonts.uiBold, fontSize: fp(13), color: colors.textPrimary },
  verseWhere: { fontFamily: fonts.ui, fontSize: fp(11), color: colors.textSecondary },
  keyPill: { marginRight: 'auto', borderRadius: wp(8), paddingHorizontal: wp(8), maxWidth: '45%' },
  keyText: { fontFamily: QURAN_FONT, paddingHorizontal: wp(4), fontSize: fp(14), lineHeight: fp(24) },
  prev: {
    fontFamily: QURAN_FONT, paddingHorizontal: wp(4),
    fontSize: fp(16),
    lineHeight: fp(32),
    color: colors.textSecondary,
    textAlign: 'right',
    writingDirection: 'rtl',
    borderBottomWidth: 1,
    borderBottomColor: GOLD_BORDER,
    borderStyle: 'dashed',
    paddingBottom: wp(4),
  },

  stemCard: {
    backgroundColor: colors.bgWhite,
    borderRadius: wp(14),
    borderWidth: 1.5,
    borderColor: '#D9D3C2',
    paddingTop: wp(8),
    paddingBottom: wp(10),
    paddingHorizontal: wp(12),
    gap: wp(2),
  },
  stemLabel: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(12), color: colors.textSecondary },
  stemText: { fontFamily: QURAN_FONT, paddingHorizontal: wp(4), color: '#000', textAlign: 'right', writingDirection: 'rtl' },
  ellipsis: { color: colors.textSecondary },
  link: { alignItems: 'center', gap: wp(2) },
  linkLine: { width: 2, height: wp(14), backgroundColor: colors.goldButton },
  linkText: { fontFamily: fonts.uiBold, fontSize: fp(12), color: colors.slogan },
  branchCard: {
    backgroundColor: colors.bgWhite,
    borderRadius: wp(14),
    borderWidth: 1.5,
    borderRightWidth: wp(5),
    paddingTop: wp(8),
    paddingBottom: wp(10),
    paddingHorizontal: wp(12),
    gap: wp(2),
  },
  branchRefs: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(13), lineHeight: fp(21) },
  refChips: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: wp(6) },
  refChip: { borderRadius: wp(10), borderWidth: 1, borderColor: GOLD_BORDER, backgroundColor: colors.bgWhite, paddingHorizontal: wp(10), paddingVertical: wp(4) },
  refChipText: { fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.textPrimary },
  diffCard: { borderRadius: wp(14), borderWidth: 1, borderStyle: 'dashed', borderColor: '#D9D3C2', backgroundColor: colors.bgWhite, padding: wp(10) },
  diffText: { textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.textSecondary },
  diffValue: { fontFamily: fonts.uiBold },

  meaning: { backgroundColor: '#FFF8E1', borderRadius: wp(10), paddingVertical: wp(6), paddingHorizontal: wp(10), marginTop: wp(3) },
  meaningText: { textAlign: 'right', writingDirection: 'rtl', fontFamily: fonts.ui, fontSize: fp(14), lineHeight: fp(25), color: colors.textPrimary },
  meaningRef: { fontFamily: fonts.uiBold },
  meaningSource: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(12), lineHeight: fp(21), color: colors.textSecondary },

  noteCard: { backgroundColor: '#FFF8E1', borderRadius: wp(14), borderWidth: 1, borderColor: GOLD_BORDER, padding: wp(10), gap: wp(4) },
  noteHeader: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  noteTitle: { fontFamily: fonts.uiBold, fontSize: fp(13), color: colors.slogan },
  noteEdit: { fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.primary },
  noteText: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(14), lineHeight: fp(24), color: colors.textPrimary },
  notePlaceholder: { textAlign: 'right', fontFamily: fonts.ui, fontSize: fp(12), lineHeight: fp(20), color: colors.textSecondary },
  noteInput: {
    minHeight: wp(70),
    borderRadius: wp(10),
    borderWidth: 1,
    borderColor: GOLD_BORDER,
    backgroundColor: colors.bgWhite,
    padding: wp(10),
    fontFamily: fonts.ui,
    fontSize: fp(14),
    color: colors.textPrimary,
    textAlignVertical: 'top',
    writingDirection: 'rtl',
  },
  noteButtons: { flexDirection: 'row-reverse', gap: wp(8) },
  noteSave: { flex: 1, minHeight: wp(44), borderRadius: wp(12), backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  noteSaveText: { fontFamily: fonts.uiBold, fontSize: fp(14), color: colors.textLight },
  noteCancel: { flex: 1, minHeight: wp(44), borderRadius: wp(12), borderWidth: 1, borderColor: GOLD_BORDER, backgroundColor: colors.bgWhite, alignItems: 'center', justifyContent: 'center' },
  noteCancelText: { fontFamily: fonts.uiMedium, fontSize: fp(14), color: colors.textSecondary },

  pairsCard: { backgroundColor: '#FBE9E7', borderRadius: wp(14), padding: wp(12), gap: wp(4) },
  pairsTitle: { textAlign: 'right', fontFamily: fonts.uiBold, fontSize: fp(13), color: '#9C2F2F' },
  pairsText: { textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.textPrimary },

  actions: { flexDirection: 'row-reverse', gap: wp(10), marginTop: wp(4) },
  primary: { flex: 1.6, minHeight: wp(46), borderRadius: wp(14), backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontFamily: fonts.uiBold, fontSize: fp(15), color: colors.textLight },
  secondary: { flex: 1, minHeight: wp(46), borderRadius: wp(14), borderWidth: 1, borderColor: GOLD_BORDER, backgroundColor: colors.bgWhite, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontFamily: fonts.uiMedium, fontSize: fp(13), color: colors.textSecondary },
});

export default CompareScreen;
