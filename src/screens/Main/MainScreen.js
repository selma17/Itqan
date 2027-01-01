import React from 'react';
import { View, StatusBar, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import { wp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import HomeHeader from '../../components/home/HomeHeader';
import TodayCard from '../../components/home/TodayCard';
import TestCard from '../../components/home/TestCard';
import ProgressCard from '../../components/home/ProgressCard';
import SectionTiles from '../../components/home/SectionTiles';
import DuaaCard from '../../components/home/DuaaCard';
import BottomTabBar, { TAB_BAR_CLEARANCE } from '../../components/home/BottomTabBar';
import AboutModal from '../../components/home/AboutModal';
import UpdateModal from '../../components/home/UpdateModal';
import useMainScreen, { APP_VERSION } from './useMainScreen';
import useProgress from '../../hooks/useProgress';
import { splitMistakes } from '../../utils/progressStats';
import useStatistics from '../../hooks/useStatistics';
import useMutashabihat from '../../hooks/useMutashabihat';
import { isGroupDue } from '../../services/similarStore';
import { useTadabburData } from '../../hooks/useTadabbur';
import useToday from '../../hooks/useToday';
import { isDayDone } from '../../services/tadabburStore';
import WideBackdrop from '../../components/shared/WideBackdrop';

const MainScreen = ({ navigation }) => {
  const main = useMainScreen(navigation);
  // آيات de أخطاؤك à réviser aujourd'hui (pastille sur la ligne).
  const { progress } = useProgress();
  const statistics = useStatistics();
  const dueMistakes = progress ? splitMistakes(progress.mistakes).due : [];
  // Groupes de المتشابهات à réviser aujourd'hui, les plus en retard d'abord (10 par séance, comme dans المتشابهات).
  const sim = useMutashabihat();
  const similarDueIds = sim.data
    ? Object.entries(sim.data.groups)
      .filter(([id, e]) => {
        const group = sim.index.byId[id];
        return group && isGroupDue(e) && sim.quizzable(group);
      })
      .sort(([, a], [, b]) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0))
      .map(([id]) => id)
    : [];
  const due = dueMistakes.length;
  const similarDue = similarDueIds.length;

  // « اليوم » sur la tuile tant que آية اليوم n'a pas été vue.
  const tadabbur = useTadabburData();
  const today = useToday();
  const tadabburTag = tadabbur && !isDayDone(tadabbur, today) ? 'اليوم' : null;

  // Un seul bouton : d'abord les fautes, puis les متشابهات au retour.
  const startToday = () => {
    if (due > 0) navigation.navigate('Review', { keys: dueMistakes.map(m => m.key), mode: 'due', nextSimilar: similarDueIds.slice(0, 10) });
    else if (similarDue > 0) navigation.navigate('SimilarQuiz', { ids: similarDueIds.slice(0, 10), mode: 'due' });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <WideBackdrop />
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.column}>
          <HomeHeader onInfoPress={main.openAbout} />

          <View style={styles.body}>
            <TodayCard
              mistakesDue={due}
              similarDue={similarDue}
              streak={statistics.ready ? statistics.streak : 0}
              onMistakes={() => navigation.navigate('Mistakes')}
              onSimilar={() => navigation.navigate('Mutashabihat')}
              onStart={startToday}
            />
            <TestCard onPress={main.openTests} />
            <ProgressCard statistics={statistics} onPress={() => navigation.navigate('Stats')} />
            <SectionTiles
              tiles={[
                { key: 'similar', icon: 'split', title: 'المتشابهات', count: similarDue, onPress: () => navigation.navigate('Mutashabihat') },
                { key: 'mistakes', icon: 'history', title: 'أخطاؤك', count: due, onPress: () => navigation.navigate('Mistakes') },
                { key: 'tadabbur', icon: 'book-open', title: 'تدبّر القرآن', tag: tadabburTag, onPress: () => navigation.navigate('Tadabbur') },
              ]}
            />
            <DuaaCard
              duaa={main.duaa}
              copied={main.duaaCopied}
              onNext={main.nextDuaa}
              onCopy={main.copyDuaa}
              onShare={main.shareDuaa}
            />
          </View>
        </View>
      </ScrollView>

      <BottomTabBar active="home" onTabPress={main.onTabPress} />

      <AboutModal
        visible={main.aboutVisible}
        version={APP_VERSION}
        actions={main.aboutActions}
        onClose={main.closeAbout}
      />
      <UpdateModal
        visible={main.updateVisible}
        info={main.updateInfo}
        onUpdate={main.confirmUpdate}
        onLater={main.snoozeUpdate}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  scrollContent: { flexGrow: 1, paddingBottom: TAB_BAR_CLEARANCE },
  column: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  body: { paddingHorizontal: wp(16), gap: wp(12), paddingTop: wp(6) },
});

export default MainScreen;
