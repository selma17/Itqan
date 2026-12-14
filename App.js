import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useFonts } from 'expo-font';
import { Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import {
  ReadexPro_400Regular,
  ReadexPro_500Medium,
  ReadexPro_600SemiBold,
  ReadexPro_700Bold,
} from '@expo-google-fonts/readex-pro';
import { ScheherazadeNew_400Regular } from '@expo-google-fonts/scheherazade-new';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { QuranProvider } from './src/context/QuranContext';
import ErrorBoundary from './src/components/ErrorBoundary';

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    QaloonFont: require('./assets/fonts/qaloon.10.ttf'),
    HafsFont: require('./assets/fonts/hafs.ttf'),
    WarshFont: require('./assets/fonts/warsh.ttf'),
    DooriFont: require('./assets/fonts/doori.ttf'),
    Amiri_400Regular,
    Amiri_700Bold,
    ScheherazadeNew_400Regular,
    ReadexPro_400Regular,
    ReadexPro_500Medium,
    ReadexPro_600SemiBold,
    ReadexPro_700Bold,
  });

  // Si une police ne se charge pas, on continue avec la police système plutôt que de bloquer sur le chargement.
  if (!fontsLoaded && !fontError) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f6f0' }}>
        <ActivityIndicator size="large" color="#2d5a3e" />
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <QuranProvider>
          <AppNavigator />
        </QuranProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}