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
    return data;
  },

  async updatePreferences(preferences: Record<string, boolean>): Promise<void> {
    await apiClient.patch(ENDPOINTS.NOTIFICATIONS.PREFERENCES, preferences);
  },
};
