'use client';

import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from '@expo-google-fonts/inter';
import { useFonts } from 'expo-font';
import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { FamilyGridTheme, Fonts, Palette } from '@/constants/Colors';
import { AuthProvider } from '@/services/auth-context';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  anchor: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  return (
    <AuthProvider>
      <ThemeProvider value={FamilyGridTheme}>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: Palette.deepNavy },
            headerTintColor: Palette.cream,
            headerTitleStyle: { fontFamily: Fonts.bold, fontWeight: '700', color: Palette.cream },
            contentStyle: { backgroundColor: Palette.cream },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="welcome"
            options={{
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="profile"
            options={{
              title: 'Profile & Settings',
            }}
          />
          <Stack.Screen
            name="search"
            options={{
              title: 'Search',
            }}
          />
          <Stack.Screen
            name="notes"
            options={{
              title: 'Notes',
            }}
          />
          <Stack.Screen
            name="brands"
            options={{
              title: 'Brands',
            }}
          />
          <Stack.Screen
            name="sizes"
            options={{
              title: 'Brand Sizes',
            }}
          />
          <Stack.Screen
            name="measurements"
            options={{
              title: 'Measurements',
            }}
          />
          <Stack.Screen
            name="members"
            options={{
              title: 'Family Members',
            }}
          />
          <Stack.Screen
            name="forgot-password"
            options={{
              title: 'Reset Password',
            }}
          />
          <Stack.Screen
            name="login"
            options={{
              title: 'Sign In',
            }}
          />
          <Stack.Screen
            name="signup"
            options={{
              title: 'Create Account',
            }}
          />
          <Stack.Screen
            name="auth"
            options={{
              title: 'Account & Sign In',
            }}
          />
          <Stack.Screen
            name="modal"
            options={{
              presentation: 'modal',
              title: 'FamilyGrid Guide',
            }}
          />
        </Stack>
      </ThemeProvider>
    </AuthProvider>
  );
}
