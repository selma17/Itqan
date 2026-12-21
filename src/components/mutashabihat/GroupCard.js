import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';
import ReviewLadder from '../stats/ReviewLadder';
import { keyWord, branchesOf } from '../../utils/mutashabihat';
import { verseColor, QURAN_FONT } from './palette';
import { kindOf } from './kinds';

// Début commun : les mots de la première آية avant son premier mot propre (au moins 2),
// sinon ses premiers mots.
const commonStart = (marked) => {
  const words = marked[0]?.words ?? [];
  const firstDiff = words.findIndex(w => w.diff);
  const end = firstDiff >= 2 ? firstDiff : Math.min(words.length, 6);
  return words.slice(0, end).map(w => w.t).join(' ');
};

// Passage commun affiché sur la carte selon le type du groupe.
const stemOf = (marked, kind) => {
  if (kind === 'r') return (marked[0]?.words ?? []).map(w => w.t).join(' ');
  const tree = branchesOf(marked, kind);
  if (tree) return tree.fromEnd ? `… ${tree.stem}` : `${tree.stem} …`;
  return `${commonStart(marked)} …`;
};

// Carte d'un groupe dans la liste : type, références, passage commun, mot propre à chaque
// آية (dans sa couleur) et, s'il est suivi, son état de révision.
// status : { label, tone: 'red' | 'gold' | 'grey' } ; due : { text, late } ; entry : suivi ou null.
const GroupCard = ({ refs, marked, kind, count, status, entry, due, onPress }) => {
  const k = kindOf(kind);
  return (
  <TouchableOpacity style={[styles.card, { borderRightColor: k.fg }]} onPress={onPress} activeOpacity={0.85}>
    <View style={styles.header}>
      <View style={[styles.kind, { backgroundColor: k.bg }]}>
        <Text style={[styles.kindText, { color: k.fg }]}>{k.label}</Text>
      </View>
      {status ? (
        <View style={[styles.pill, styles[`pill_${status.tone}`]]}>
          <Text style={[styles.pillText, styles[`pillText_${status.tone}`]]}>{status.label}</Text>
        </View>
      ) : null}
    </View>
    {/* Références sur leur propre ligne : entre les deux pastilles, elles débordaient. */}
    <Text style={styles.refs} numberOfLines={2}>{kind === 'r' ? `${count} مواضع` : refs}</Text>
    <Text style={styles.stem} numberOfLines={1}>{stemOf(marked, kind)}</Text>
    <View style={styles.keys}>
      {kind === 'r' ? null : marked.map((m, i) => {
        const word = keyWord(m);
        if (!word) return null;
        const c = verseColor(i);
        return (
          <View key={m.key} style={[styles.key, { backgroundColor: c.bg }]}>
            <Text style={[styles.keyText, { color: c.fg }]} numberOfLines={1}>{word}</Text>
          </View>
        );
      })}
    </View>
    {entry ? (
      <View style={styles.ladderRow}>
        <ReviewLadder step={entry.step} mastered={entry.mastered} />
        {due ? <Text style={[styles.due, due.late && styles.dueLate]}>{due.text}</Text> : null}
      </View>
    ) : null}
  </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgWhite,
    borderRadius: wp(16),
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRightWidth: wp(4),
    paddingVertical: wp(10),
    paddingHorizontal: wp(12),
    gap: wp(6),
  },
  header: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: wp(8) },
  kind: { borderRadius: wp(8), paddingVertical: wp(1), paddingHorizontal: wp(8) },
  kindText: { fontFamily: fonts.uiBold, fontSize: fp(11), lineHeight: fp(18), includeFontPadding: false },
  refs: { textAlign: 'right', fontFamily: fonts.uiMedium, fontSize: fp(12), lineHeight: fp(19), color: colors.textSecondary },
  pill: { borderRadius: wp(8), paddingVertical: wp(1), paddingHorizontal: wp(8) },
  pill_red: { backgroundColor: '#FBE9E7' },
  pill_gold: { backgroundColor: '#F3EAC9' },
  pill_grey: { backgroundColor: '#EFEDE6' },
  pillText: { fontFamily: fonts.uiMedium, fontSize: fp(10), lineHeight: fp(17), includeFontPadding: false },
  pillText_red: { color: '#9C2F2F' },
  pillText_gold: { color: '#6B5418' },
  pillText_grey: { color: '#5B665D' },
  stem: { fontFamily: QURAN_FONT, paddingHorizontal: wp(4), fontSize: fp(19), lineHeight: fp(36), color: '#000', textAlign: 'right', writingDirection: 'rtl' },
  keys: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: wp(6) },
  key: { borderRadius: wp(10), paddingHorizontal: wp(10), paddingVertical: wp(1), maxWidth: '100%' },
  keyText: { fontFamily: QURAN_FONT, paddingHorizontal: wp(4), fontSize: fp(16), lineHeight: fp(30) },
  ladderRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(8) },
  due: { fontFamily: fonts.uiMedium, fontSize: fp(11), color: colors.textSecondary },
  dueLate: { color: colors.error },
});

export default GroupCard;
