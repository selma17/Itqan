import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MainScreen from '../screens/Main';
import SurahSelectionScreen from '../screens/SurahSelection';
import PageSelectionScreen from '../screens/PageSelection';
import HizbSelectionScreen from '../screens/HizbSelection';
import TestScreen from '../screens/Test';
import ResultsScreen from '../screens/Results';
import CustomResultsScreen from '../screens/CustomResults';
import CustomTestScreen from '../screens/CustomTest';
import CustomTestSetupScreen from '../screens/CustomTestSetup';
import QuranReadingScreen from '../screens/QuranReadingScreen';
import TestsScreen from '../screens/Tests';
import SettingsScreen from '../screens/SettingsScreen';
import GeneralPartsSelectionScreen from '../screens/GeneralPartsSelection';
import InstructionsScreen from '../screens/InstructionsScreen';
import MistakesScreen from '../screens/Mistakes';
import ReviewScreen from '../screens/Review';
import StatsScreen from '../screens/Stats';
import MutashabihatScreen from '../screens/Mutashabihat';
import CompareScreen from '../screens/Mutashabihat/CompareScreen';
import SimilarQuizScreen from '../screens/Mutashabihat/SimilarQuizScreen';
import { SimilarTestSetupScreen, SimilarTestScreen } from '../screens/SimilarTest';
import MemorizationScopeScreen from '../screens/MemorizationScope';
import TadabburScreen from '../screens/Tadabbur';
import MeaningScreen from '../screens/Tadabbur/MeaningScreen';
import AmalScreen from '../screens/Tadabbur/AmalScreen';
import JournalScreen from '../screens/Tadabbur/JournalScreen';
import { navigationRef } from './navigationRef';
const Stack = createNativeStackNavigator();

const AppNavigator = ({ onReady }) => {
  return (
    <NavigationContainer ref={navigationRef} onReady={onReady}>
      <Stack.Navigator
        initialRouteName="Main"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: '#f8f6f0' },
        }}>
        
        <Stack.Screen 
          name="Main" 
          component={MainScreen}
          options={{ title: 'القائمة الرئيسية' }}
        />
        
        <Stack.Screen 
          name="SurahSelection" 
          component={SurahSelectionScreen}
          options={{ title: 'اختيار السورة' }}
        />
        
        <Stack.Screen 
          name="PageSelection" 
          component={PageSelectionScreen}
          options={{ title: 'اختيار الصفحات' }}
        />

        <Stack.Screen 
          name="HizbSelection" 
          component={HizbSelectionScreen}
          options={{ title: 'اختيار السورة' }}
        />
        
                
        <Stack.Screen 
          name="Test" 
          component={TestScreen}
          options={{ title: 'الاختبار' }}
        />
        
        <Stack.Screen 
          name="Results" 
          component={ResultsScreen}
          options={{ title: 'النتائج' }}
        />

        <Stack.Screen 
          name="CustomTestSetup" 
          component={CustomTestSetupScreen} 
        />

        <Stack.Screen 
          name="CustomTest" 
          component={CustomTestScreen} 
        />

        <Stack.Screen 
          name="CustomResults" 
          component={CustomResultsScreen} 
        />

        <Stack.Screen 
          name="QuranReading" 
          component={QuranReadingScreen}
          options={{ title: 'قراءة المصحف' }}
        />

      <Stack.Screen
        name="Tests"
        component={TestsScreen}
        options={{ title: 'الاختبارات' }}
      />

      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'الإعدادات' }}
      />

      <Stack.Screen 
      name="GeneralPartsSelection" 
      component={GeneralPartsSelectionScreen} 
      />

      <Stack.Screen 
      name="Instructions" 
      component={InstructionsScreen} 
      />

      <Stack.Screen name="Mistakes" component={MistakesScreen} options={{ title: 'أخطاؤك' }} />
      <Stack.Screen name="Review" component={ReviewScreen} options={{ title: 'مراجعة الأخطاء' }} />
      <Stack.Screen name="Stats" component={StatsScreen} options={{ title: 'إحصائياتي' }} />
      <Stack.Screen name="Mutashabihat" component={MutashabihatScreen} options={{ title: 'المتشابهات' }} />
      <Stack.Screen name="SimilarCompare" component={CompareScreen} options={{ title: 'المقارنة' }} />
      <Stack.Screen name="SimilarQuiz" component={SimilarQuizScreen} options={{ title: 'اختبار المتشابهات' }} />
      <Stack.Screen name="SimilarTestSetup" component={SimilarTestSetupScreen} options={{ title: 'اختبار المتشابهات' }} />
      <Stack.Screen name="SimilarTest" component={SimilarTestScreen} options={{ title: 'اختبار المتشابهات' }} />
      <Stack.Screen name="MemorizationScope" component={MemorizationScopeScreen} options={{ title: 'نطاق حفظي' }} />
      <Stack.Screen name="Tadabbur" component={TadabburScreen} options={{ title: 'تدبّر القرآن' }} />
      {/* بطاقة المعنى : feuille par-dessus l'écran d'où on l'ouvre (test, résultats, أخطاؤك…). */}
      <Stack.Screen
        name="Meaning"
        component={MeaningScreen}
        options={{ title: 'المعنى', presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }}
      />
      <Stack.Screen name="Amal" component={AmalScreen} options={{ title: 'عمل اليوم' }} />
      <Stack.Screen name="TadabburJournal" component={JournalScreen} options={{ title: 'تدبّراتي' }} />
        
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;