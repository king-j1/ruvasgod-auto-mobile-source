
import { AuthProvider } from '@/contexts/auth-context';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <AuthProvider>
      <ThemeProvider value={DefaultTheme}>
        <AnimatedSplashOverlay />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="buy" />
          <Stack.Screen name="rent" />
          <Stack.Screen name="verification" />
        </Stack>
      </ThemeProvider>
    </AuthProvider>
  );
}
