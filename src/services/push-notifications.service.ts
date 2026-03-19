import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { router } from 'expo-router';
import { NotificationService } from '@services/notification.service';
import { logger } from '@utils/logger';
import type { NotificationType } from '@app-types/notification.types';

// Configure how notifications are handled when app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

interface NotificationData {
  type?: NotificationType;
  id?: string;
  bus_id?: string;
  line_id?: string;
  stop_id?: string;
  trip_id?: string;
  disruption_id?: string;
  reward_id?: string;
}

function navigateFromNotification(data: NotificationData): void {
  if (!data?.type) return;

  switch (data.type) {
    case 'trip_update':
      if (data.trip_id) router.push(`/(driver)/trip/${data.trip_id}` as never);
      else router.push('/(driver)/trips' as never);
      break;
    case 'driver_approved':
    case 'driver_rejected':
      router.push('/(driver)/profile');
      break;
    case 'bus_approved':
    case 'bus_rejected':
      router.push('/(driver)/bus-management');
      break;
    case 'disruption':
      router.push('/(passenger)/disruptions');
      break;
    case 'reward':
      router.push('/(passenger)/rewards');
      break;
    case 'waiting_verified':
      router.push('/(passenger)/reputation');
      break;
    case 'system':
      router.push('/(passenger)/notifications');
      break;
    default:
      break;
  }
}

export const PushNotificationsService = {
  async requestPermissionsAndRegister(): Promise<void> {
    if (Platform.OS === 'web') return; // Push not supported on web
    if (!Device.isDevice) {
      logger.warn('[Push] Skipping push registration — not a physical device');
      return;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      logger.warn('[Push] Push notification permission denied');
      return;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'DZ Bus Tracker',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#06B6D4',
        sound: 'default',
      });
    }

    try {
      const tokenData = await Notifications.getExpoPushTokenAsync();
      const platform = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';

      await NotificationService.registerDeviceToken({
        token: tokenData.data,
        platform,
      });

      logger.info('[Push] Device token registered:', tokenData.data);
    } catch (err) {
      logger.error('[Push] Failed to register device token:', err);
    }
  },

  setupNotificationListeners(): () => void {
    if (Platform.OS === 'web') return () => {}; // No-op on web
    // Foreground notification received
    const foregroundSub = Notifications.addNotificationReceivedListener((notification) => {
      logger.info('[Push] Notification received in foreground:', notification.request.identifier);
    });

    // User tapped a notification (app was background/killed)
    const tapSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as NotificationData;
      logger.info('[Push] Notification tapped, data:', data);
      navigateFromNotification(data);
    });

    return () => {
      foregroundSub.remove();
      tapSub.remove();
    };
  },

  async getLastTappedNotification(): Promise<void> {
    if (Platform.OS === 'web') return; // Not available on web
    // Handle cold-start: if user opened app from a tapped notification
    const lastResponse = await Notifications.getLastNotificationResponseAsync();
    if (lastResponse) {
      const data = lastResponse.notification.request.content.data as NotificationData;
      navigateFromNotification(data);
    }
  },
};
