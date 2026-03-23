import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { queryClient, asyncStoragePersister } from '../lib/queryClient';
import { AuthProvider, useAuth } from '../lib/AuthContext';
import { initI18n } from '../lib/i18n';
import { setupNotificationHandler } from '../lib/notifications';
import '../lib/i18n';

function RootLayoutNav() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const hasNavigated = useRef(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [hasLoaded, setHasLoaded] = useState(false);

  // Fade in when loading completes
  useEffect(() => {
    if (!loading && !hasLoaded) {
      setHasLoaded(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [loading, hasLoaded]);

  // Navigation guard
  useEffect(() => {
    if (loading) return;

    const inOnboarding = segments[0] === 'onboarding';
    const inTabs = segments[0] === '(tabs)';

    if (!user) {
      if (!inOnboarding) {
        router.replace('/onboarding/welcome');
      }
      return;
    }

    if (hasNavigated.current) return;

    // User is authenticated — go to tabs
    if (!inTabs) {
      hasNavigated.current = true;
      router.replace('/(tabs)');
    }
  }, [user, loading, segments]);

  // Reset navigation flag on user change (login/logout)
  useEffect(() => {
    hasNavigated.current = false;
  }, [user?.id]);

  // Show splash while loading
  if (loading) {
    return (
      <View style={styles.splash}>
        {/* Replace with your splash content */}
      </View>
    );
  }

  return (
    <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </Animated.View>
  );
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      setupNotificationHandler();
      await initI18n();
      setReady(true);
    };
    init().catch(() => setReady(true));
  }, []);

  if (!ready) {
    return <View style={styles.splash} />;
  }

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: asyncStoragePersister }}
    >
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </PersistQueryClientProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});
