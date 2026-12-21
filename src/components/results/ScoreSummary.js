import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import Svg, { Circle } from 'react-native-svg';
import { Icon } from '../../icones';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';

const RING_SIZE = wp(104);

// Anneau de progression doré avec le pourcentage et une légende au centre.
export const ScoreRing = ({ percentage, caption, size = RING_SIZE }) => {
  const stroke = Math.round(size * 0.09);
  // Marge de 2 px : évite que le trait soit rogné par les bords du SVG.
  const radius = (size - stroke) / 2 - 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(percentage, 100) / 100);

  return (
    <View style={[styles.ringBox, { width: size, height: size }]}>
      <Svg width={size} height={size} style={styles.ringSvg} overflow="visible">
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke="#EFE8D2" strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.secondary}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          fill="none"
        />
      </Svg>
      <View style={styles.ringCenter}>
        <Text style={[styles.percentage, size < RING_SIZE && styles.percentageSmall]}>{percentage}%</Text>
        {caption ? <Text style={styles.outOf}>{caption}</Text> : null}
      </View>
    </View>
  );
};

const Stat = ({ label, value, color }) => (
  <View style={styles.stat}>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

// Carte de synthèse : anneau de score, niveau, message et trois compteurs.
// horizontal : texte à droite et anneau à gauche (au lieu de tout centrer).
// stats : [{ label, value, color }] affichés de droite à gauche.
// tag : mention affichée sous le message (ex. durée du test).
const ScoreSummary = ({ percentage, score, total, level, stats, tag, horizontal = false }) => (
  <View style={styles.card}>
    <View style={[styles.top, horizontal ? styles.topHorizontal : styles.topCentered]}>
      <ScoreRing percentage={percentage} caption={`${score} من ${total}`} />
      <View style={horizontal ? styles.textsRight : styles.textsCentered}>
        <View style={styles.titleRow}>
          {!horizontal && <View style={styles.diamond} />}
          <Text style={[styles.title, horizontal && styles.titleLarge]}>{level.title}</Text>
          {!horizontal && <View style={styles.diamond} />}
        </View>
        <Text style={[styles.message, horizontal && styles.messageRight]}>{level.message}</Text>
        {tag ? (
          <View style={styles.tag}>
            <Icon name="clock" size={wp(12)} color={colors.slogan} />
            <Text style={styles.tagText}>{tag}</Text>
          </View>
        ) : null}
      </View>
    </View>

    <View style={styles.statsRow}>
      {stats.map((stat, i) => (
        <React.Fragment key={stat.label}>
          {i > 0 && <View style={styles.divider} />}
          <Stat {...stat} />
        </React.Fragment>
      ))}
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgWhite,
    borderRadius: wp(22),
    padding: wp(16),
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 8,
  },
  top: { alignItems: 'center', gap: wp(10) },
  topCentered: { flexDirection: 'column' },
  topHorizontal: { flexDirection: 'row-reverse', justifyContent: 'space-between' },
  textsCentered: { alignItems: 'center', gap: wp(2) },
  textsRight: { flex: 1, alignItems: 'flex-end', gap: wp(2) },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: wp(8) },
  diamond: {
    width: wp(6),
    height: wp(6),
    backgroundColor: colors.secondary,
    transform: [{ rotate: '45deg' }],
  },
  title: { fontFamily: fonts.quranBold, fontSize: fp(22), lineHeight: fp(39), color: colors.primary },
  titleLarge: { fontSize: fp(30), lineHeight: fp(46) },
  tag: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(4),
    backgroundColor: '#F3EAC9',
    borderRadius: wp(8),
    paddingVertical: wp(2),
    paddingHorizontal: wp(8),
    marginTop: wp(6),
  },
  tagText: { fontFamily: fonts.uiMedium, fontSize: fp(10), color: colors.slogan },
  message: { fontFamily: fonts.ui, fontSize: fp(13), color: colors.textSecondary, textAlign: 'center' },
  messageRight: { textAlign: 'right' },

  ringBox: { flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  ringSvg: { position: 'absolute', transform: [{ rotate: '-90deg' }] },
  ringCenter: { alignItems: 'center' },
  percentage: { fontFamily: fonts.uiBold, fontSize: fp(20), color: colors.primary },
  percentageSmall: { fontSize: fp(15) },
  outOf: { fontFamily: fonts.ui, fontSize: fp(9), color: colors.textSecondary },

  statsRow: {
    flexDirection: 'row-reverse',
    marginTop: wp(14),
    paddingTop: wp(12),
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontFamily: fonts.uiBold, fontSize: fp(18), lineHeight: fp(24) },
  statLabel: { fontFamily: fonts.ui, fontSize: fp(10), color: colors.textSecondary },
  divider: { width: 1, backgroundColor: colors.borderLight },
});

export default ScoreSummary;
