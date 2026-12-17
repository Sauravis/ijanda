import React, { useCallback, useEffect } from 'react';
import { View } from 'react-native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './AppNavigator';
import { fontAssets } from './src/theme';

// Mantiene visible el splash nativo hasta que las fuentes estén listas,
// para evitar un parpadeo con la tipografía del sistema.
SplashScreen.preventAutoHideAsync().catch(() => {
  // En web o si el splash ya se ocultó, no hay nada que hacer.
});

export default function App() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const ready = fontsLoaded || !!fontError;

  useEffect(() => {
    if (fontError) {
      // Si las fuentes fallan, la app arranca igualmente con la tipografía del sistema.
      console.warn('No se pudieron cargar las fuentes de iJanda:', fontError);
    }
  }, [fontError]);

  const onLayoutRootView = useCallback(() => {
    if (ready) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
        <AppNavigator />
      </View>
    </SafeAreaProvider>
  );
}
