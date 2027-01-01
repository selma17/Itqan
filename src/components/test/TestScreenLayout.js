import React from 'react';
import { View, StatusBar, StyleSheet } from 'react-native';
import { Text } from '../shared/AppText';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import FormHeader from '../shared/FormHeader';
import ScoreBar from './ScoreBar';
import QuestionCard from './QuestionCard';
import TestActions from './TestActions';
import PreviousStrip from './PreviousStrip';
import useHardwareBack from '../../hooks/useHardwareBack';
import WideBackdrop from '../shared/WideBackdrop';

// Barre de progression dorée du header : progress = { current, total }.
const HeaderProgress = ({ current, total }) => (
  <View style={styles.progressRow}>
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${Math.min(100, (current / total) * 100)}%` }]} />
    </View>
    <Text style={styles.progressText}>{current}/{total}</Text>
  </View>
);

// Squelette commun des écrans de test : header + progression, scores, carte de la question, actions.
// question : props de QuestionCard ; actions : props de TestActions ; caption : pastille sous la carte.
// previous : question précédente (useMistakeCapture), pour lire son sens.
// onBack sert aussi au retour d'Android : on ne quitte jamais un test sans confirmation.
const TestScreenLayout = ({
  title = 'اختبار القرآن الكريم',
  onBack,
  headerRight,
  progress,
  correct,
  wrong,
  previous,
  question,
  caption,
  actions,
  children,
}) => {
  useHardwareBack(onBack);
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <WideBackdrop />
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.column}>
        <FormHeader title={title} onBack={onBack} rightSlot={headerRight}>
          {progress ? <HeaderProgress current={progress.current} total={progress.total} /> : null}
        </FormHeader>

        <View style={styles.content}>
          <ScoreBar correct={correct} wrong={wrong} />
          {previous ? <PreviousStrip previous={previous} /> : null}
          {/* key : nouvelle question = nouvelle carte, donc verset affiché sans flou et remonté en haut. */}
          <QuestionCard key={question.badge} {...question} />
          {caption ? <Text style={styles.caption}>{caption}</Text> : null}
        </View>

        <TestActions {...actions} />
      </View>
      {children}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  content: { flex: 1, padding: wp(16), gap: wp(10) },
  progressRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: wp(10), marginTop: wp(10) },
  track: {
    flex: 1,
    height: wp(5),
    borderRadius: wp(3),
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
    transform: [{ scaleX: -1 }],
  },
  fill: { height: '100%', backgroundColor: colors.goldButton, borderRadius: wp(3) },
  progressText: { fontFamily: fonts.uiMedium, fontSize: fp(11), color: colors.goldButton },
  caption: {
    alignSelf: 'center',
    fontFamily: fonts.uiMedium,
    fontSize: fp(11),
    color: colors.slogan,
    backgroundColor: '#F3EAC9',
    borderRadius: wp(10),
    paddingVertical: wp(3),
    paddingHorizontal: wp(12),
    overflow: 'hidden',
  },
});

export default TestScreenLayout;
