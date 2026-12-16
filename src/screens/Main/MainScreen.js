import React from 'react';
import { View, Text, StatusBar, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import HomeHeader from '../../components/home/HomeHeader';
import HeroCard from '../../components/home/HeroCard';
import DuaaCard from '../../components/home/DuaaCard';
import HomeSectionRow from '../../components/home/HomeSectionRow';
import BottomTabBar, { TAB_BAR_CLEARANCE } from '../../components/home/BottomTabBar';
import AboutModal from '../../components/home/AboutModal';
import UpdateModal from '../../components/home/UpdateModal';
import useMainScreen, { APP_VERSION } from './useMainScreen';
import useProgress from '../../hooks/useProgress';
import { dueCount } from '../../utils/progressStats';
import useMutashabihat from '../../hooks/useMutashabihat';
import { isGroupDue } from '../../services/similarStore';

const MainScreen = ({ navigation }) => {
  const main = useMainScreen(navigation);
  // آيات de أخطاؤك à réviser aujourd'hui (pastille sur la ligne).
  const { progress } = useProgress();
  const due = progress ? dueCount(progress.mistakes) : 0;
  // Groupes de المتشابهات à réviser aujourd'hui.
  const sim = useMutashabihat();
  const similarDue = sim.data
    ? Object.entries(sim.data.groups).filter(([id, e]) => {
      const group = sim.index.byId[id];
      return group && isGroupDue(e) && sim.quizzable(group);
    }).length
    : 0;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.column}>
          <HomeHeader onInfoPress={main.openAbout} />

          <View style={styles.body}>
            <HeroCard onPress={main.openTests} />
            <DuaaCard
              duaa={main.duaa}
              copied={main.duaaCopied}
              onNext={main.nextDuaa}
              onCopy={main.copyDuaa}
              onShare={main.shareDuaa}
            />

            <Text style={styles.sectionLabel}>الأقسام</Text>
            <HomeSectionRow
              icon="book-open"
              title="تدبر القرآن"
              description="معاني الآيات وتطبيقاتها"
              soon
              onPress={main.notifySoon}
            />
            <HomeSectionRow
              icon="split"
              title="المتشابهات"
              description="ميّز بين الآيات المتشابهة في اللفظ"
              count={similarDue}
              onPress={() => navigation.navigate('Mutashabihat')}
            />
            <HomeSectionRow
              icon="history"
              title="أخطاؤك"
              description="راجع الآيات التي أخطأت فيها في وقتها"
              count={due}
              onPress={() => navigation.navigate('Mistakes')}
            />
            <HomeSectionRow
              icon="bar-chart"
              title="إحصائياتي"
              description="تابع تقدمك وأداءك في الاختبارات"
              onPress={() => navigation.navigate('Stats')}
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
  body: { paddingHorizontal: wp(20), gap: wp(14), paddingTop: wp(6) },
  sectionLabel: {
    fontFamily: fonts.uiBold,
    fontSize: fp(15),
    color: colors.textPrimary,
    textAlign: 'right',
    marginTop: wp(8),
  },
});

export default MainScreen;
