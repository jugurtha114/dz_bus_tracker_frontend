import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// On web, expo-secure-store has no native implementation — use localStorage as fallback
const isWeb = Platform.OS === 'web';

const webStorage = {
  get: (key: string): string | null => {
    try { return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null; }
    catch { return null; }
  },
  set: (key: string, value: string): void => {
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(key, value); }
    catch { /* ignore */ }
  },
  delete: (key: string): void => {
    try { if (typeof localStorage !== 'undefined') localStorage.removeItem(key); }
    catch { /* ignore */ }
  },
};

export const Storage = {
  async get(key: string): Promise<string | null> {
    if (isWeb) return webStorage.get(key);
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },

  async set(key: string, value: string): Promise<void> {
    if (isWeb) { webStorage.set(key, value); return; }
    await SecureStore.setItemAsync(key, value);
  },

  async delete(key: string): Promise<void> {
    if (isWeb) { webStorage.delete(key); return; }
    await SecureStore.deleteItemAsync(key);
  },

  async getJSON<T>(key: string): Promise<T | null> {
    const raw = await Storage.get(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  async setJSON<T>(key: string, value: T): Promise<void> {
    await Storage.set(key, JSON.stringify(value));
  },
};

export const StorageKeys = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
  LOCALE: 'locale',
  THEME: 'theme',
  ONBOARDING_COMPLETE: 'onboarding_complete',
  NOTIFICATION_TOKEN: 'notification_token',
} as const;
