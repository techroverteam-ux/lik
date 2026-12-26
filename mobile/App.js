import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts as useManrope,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';

import RootNavigator from './src/navigation/RootNavigator';
import AnimatedSplash from './src/components/AnimatedSplash';
import { colors } from './src/theme/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [fontsLoaded, fontsError] = useManrope({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });
  const [introDone, setIntroDone] = useState(false);

  // If a font genuinely fails to load (bad network on first install, etc.)
  // don't hang forever on a blank screen — proceed anyway so the app (and
  // its splash hand-off) is never stuck behind a font that never resolves.
  const fontsReady = fontsLoaded || !!fontsError;

  const onLayoutRootView = useCallback(async () => {
    if (fontsReady) {
      // Native splash hides immediately into our animated intro, so the
      // brand mark never disappears — it just keeps moving.
      SplashScreen.setOptions({ duration: 300, fade: true });
      await SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsReady]);

  if (!fontsReady) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: colors.bg }} onLayout={onLayoutRootView}>
        <StatusBar style="dark" />
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
        {!introDone && <AnimatedSplash onFinish={() => setIntroDone(true)} />}
      </View>
    </SafeAreaProvider>
  );
}
