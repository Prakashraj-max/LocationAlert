import { useEffect } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuthStore } from '@/src/stores/auth.store';
import { onAuthStateChanged } from '@/src/services/auth.service';
import { setupNotifications, onNotificationResponse } from '@/src/services/notification.service';
import { initiateCall } from '@/src/services/call.service';

// Import background task definition - MUST be top-level
import '@/src/services/background-task.service';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: '(tabs)',
};

function useProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isLoading, segments]);
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { setUser, setLoading } = useAuthStore();

  useProtectedRoute();

  useEffect(() => {
    // Listen for auth state changes
    const unsubscribe = onAuthStateChanged((user) => {
      setUser(user);
      SplashScreen.hideAsync();
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    // Setup notifications
    setupNotifications();

    // Handle notification action responses (Call Now button)
    const subscription = onNotificationResponse((response) => {
      const data = response.notification.request.content.data;
      const actionId = response.actionIdentifier;

      if (actionId === 'call' && data?.phoneNumber) {
        initiateCall(data.phoneNumber as string, true);
      }
    });

    return () => subscription.remove();
  }, []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="location/add"
          options={{ title: 'Add Location', presentation: 'modal' }}
        />
        <Stack.Screen
          name="location/[id]"
          options={{ title: 'Edit Location' }}
        />
        <Stack.Screen
          name="contact/add"
          options={{ title: 'Add Contact', presentation: 'modal' }}
        />
        <Stack.Screen
          name="contact/[id]"
          options={{ title: 'Edit Contact' }}
        />
        <Stack.Screen
          name="alert/create"
          options={{ title: 'Create Alert', presentation: 'modal' }}
        />
        <Stack.Screen
          name="alert/[id]"
          options={{ title: 'Edit Alert' }}
        />
        <Stack.Screen
          name="permissions"
          options={{ title: 'Permissions', presentation: 'modal' }}
        />
        <Stack.Screen
          name="modal"
          options={{ presentation: 'modal', title: 'Modal' }}
        />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
