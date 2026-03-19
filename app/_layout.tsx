import '../global.css';
import '../src/i18n';

import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useRouter, useSegments, Slot } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAuthStore } from '../src/stores/auth.store';
import { useNetworkStatus } from '../src/hooks/useNetworkStatus';
import { useWebSocket } from '../src/hooks/useWebSocket';
import { useUIStore } from '../src/stores/ui.store';
import { useBusesStore } from '../src/stores/buses.store';
import { useLinesStore } from '../src/stores/lines.store';
import { ConfirmDialog } from '../src/components/shared/ConfirmDialog';
import { PushNotificationsService } from '../src/services/push-notifications.service';
import { OfflineCacheService } from '../src/services/offline-cache.service';
import { LineService } from '../src/services/line.service';
import { StopService } from '../src/services/stop.service';

SplashScreen.preventAutoHideAsync();

function AuthGuard() {
  const router = useRouter();
  const segments = useSegments();
  const user = useAuthStore((s) => s.user);
  const isInitialized = useAuthStore((s) => s.isInitialized);

  useEffect(() => {
    if (!isInitialized) return;

    const group = segments[0] as string | undefined;
    const inAuth = group === '(auth)';
    const inPassenger = group === '(passenger)';
    const inDriver = group === '(driver)';
    const inAdmin = group === '(admin)';
    const inCorrectGroup = user?.role === 'passenger' ? inPassenger
      : user?.role === 'driver' ? inDriver
      : user?.role === 'admin' ? inAdmin
      : false;

    setTimeout(() => {
      if (!user) {
        if (!inAuth) router.replace('/(auth)/splash');
      } else if (user.role === 'passenger') {
        if (!inPassenger) router.replace('/(passenger)/' as any);
      } else if (user.role === 'driver') {
        if (!inDriver) router.replace('/(driver)/' as any);
      } else if (user.role === 'admin') {
        if (!inAdmin) router.replace('/(admin)/' as any);
      }
    }, 0);
  }, [user, isInitialized, segments]);

  return null;
}

function ConfirmDialogProvider() {
  const dialog = useUIStore((s) => s.confirmDialog);
  const hideConfirm = useUIStore((s) => s.hideConfirm);
  if (!dialog) return null;
  return (
    <ConfirmDialog
      visible={dialog.visible}
      title={dialog.title}
      message={dialog.message}
      onConfirm={dialog.onConfirm}
      onCancel={dialog.onCancel ?? hideConfirm}
      confirmLabel={dialog.confirmLabel}
      cancelLabel={dialog.cancelLabel}
      danger={dialog.danger}
    />
  );
}

function PushNotificationSetup() {
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!user) return;
    // Register device token after user logs in
    PushNotificationsService.requestPermissionsAndRegister();
    // Handle cold-start notification tap
    PushNotificationsService.getLastTappedNotification();
    // Set up foreground / tap listeners
    const cleanup = PushNotificationsService.setupNotificationListeners();
    return cleanup;
  }, [user?.id]);

  return null;
}

function OfflineCacheSetup() {
  const isNetworkAvailable = useUIStore((s) => s.isNetworkAvailable);
  const setBuses = useBusesStore((s) => s.setBuses);
  const setLines = useLinesStore((s) => s.setLines);
  const setStops = useLinesStore((s) => s.setStops);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!isNetworkAvailable) {
      // Offline: hydrate stores from local cache
      OfflineCacheService.hydrateStores(false).then(({ buses, lines, stops }) => {
        if (buses) setBuses(buses);
        if (lines) setLines(lines);
        if (stops) setStops(stops);
      });
      return;
    }

    // Online + logged in: prefetch and cache lines/stops for offline use
    if (!user) return;
    LineService.list({ page_size: 200, is_active: true })
      .then((r) => {
        const lines = r.results ?? [];
        setLines(lines);
        OfflineCacheService.saveLines(lines);
      })
      .catch(() => {});
    StopService.list({ page_size: 500 })
      .then((r) => {
        const stops = r.results ?? [];
        setStops(stops);
        OfflineCacheService.saveStops(stops);
      })
      .catch(() => {});
  }, [isNetworkAvailable, user?.id]);

  return null;
}

function WebSocketSetup() {
  useWebSocket();
  return null;
}

function LocationPermissionSetup() {
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!user || Platform.OS === 'web') return;

    async function requestPermissions() {
      const Location = await import('expo-location');
      const { Alert } = await import('react-native');
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Localisation requise',
          "Cette application a besoin d'accéder à votre position pour afficher les bus à proximité et suivre votre trajet.",
          [
            { text: 'Refuser', style: 'cancel' },
            {
              text: 'Activer',
              onPress: () => Location.requestForegroundPermissionsAsync(),
            },
          ]
        );
      }
    }

    requestPermissions();
  }, [user?.id]);

  return null;
}

export default function RootLayout() {
  const initialize = useAuthStore((s) => s.initialize);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  useNetworkStatus();

  const [fontsLoaded] = useFonts({
    'Inter-Thin': require('../assets/fonts/Inter-Thin.ttf'),
    'Inter-Light': require('../assets/fonts/Inter-Light.ttf'),
    'Inter-Regular': require('../assets/fonts/Inter-Regular.ttf'),
    'Inter-Medium': require('../assets/fonts/Inter-Medium.ttf'),
    'Inter-SemiBold': require('../assets/fonts/Inter-SemiBold.ttf'),
    'Inter-Bold': require('../assets/fonts/Inter-Bold.ttf'),
    'Inter-ExtraBold': require('../assets/fonts/Inter-ExtraBold.ttf'),
    'Inter-Black': require('../assets/fonts/Inter-Black.ttf'),
  });

  const loadSettings = useUIStore((s) => s.loadSettings);

  useEffect(() => {
    initialize();
    loadSettings();
  }, []);

  useEffect(() => {
    if (fontsLoaded && isInitialized) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isInitialized]);

  if (!fontsLoaded || !isInitialized) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthGuard />
        <WebSocketSetup />
        <PushNotificationSetup />
        <LocationPermissionSetup />
        <OfflineCacheSetup />
        <Slot />
        <ConfirmDialogProvider />
        <StatusBar style="light" />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
