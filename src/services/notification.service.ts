import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { Notification, DeviceToken } from '@app-types/notification.types';

export const NotificationService = {
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<Notification>> {
    const { data } = await apiClient.get(ENDPOINTS.NOTIFICATIONS.LIST, { params });
    return data;
  },

  async markRead(id: string): Promise<Notification> {
    const { data } = await apiClient.post(ENDPOINTS.NOTIFICATIONS.MARK_READ(id));
    return data;
  },

  async markAllRead(): Promise<void> {
    await apiClient.post(ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ);
  },

  async registerDeviceToken(token: DeviceToken): Promise<void> {
    await apiClient.post(ENDPOINTS.NOTIFICATIONS.DEVICE_TOKENS, token);
  },

  async getPreferences(): Promise<Record<string, boolean>> {
    const { data } = await apiClient.get(ENDPOINTS.NOTIFICATIONS.PREFERENCES);
    // Backend returns paginated list: [{id, notification_type, enabled, ...}]
    // Convert to Record<notification_type, enabled>
    const results: Array<{ id: string; notification_type: string; enabled: boolean }> =
      data?.results ?? (Array.isArray(data) ? data : []);
    return results.reduce((acc, p) => ({ ...acc, [p.notification_type]: p.enabled }), {} as Record<string, boolean>);
  },

  async updatePreferences(preferences: Record<string, boolean>): Promise<void> {
    // Backend expects individual records per notification_type via POST/PATCH
    // Send each changed preference as a separate POST (upsert via perform_create)
    await Promise.allSettled(
      Object.entries(preferences).map(([notification_type, enabled]) =>
        apiClient.post(ENDPOINTS.NOTIFICATIONS.PREFERENCES, { notification_type, enabled })
      )
    );
  },
};
