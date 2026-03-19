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
  FAVORITE_STOPS: 'favorite_stops',
} as const;

export interface FavoriteStopItem {
  id: string;
  name: string;
  code?: string;
  address?: string;
}

export const FavoriteStops = {
  async getAll(): Promise<FavoriteStopItem[]> {
    return (await Storage.getJSON<FavoriteStopItem[]>(StorageKeys.FAVORITE_STOPS)) ?? [];
  },

  async isFavorite(id: string): Promise<boolean> {
    const all = await FavoriteStops.getAll();
    return all.some((s) => s.id === id);
  },

  /** Toggles the stop. Returns true if added, false if removed. */
  async toggle(stop: FavoriteStopItem): Promise<boolean> {
    const all = await FavoriteStops.getAll();
    const idx = all.findIndex((s) => s.id === stop.id);
    if (idx >= 0) {
      all.splice(idx, 1);
      await Storage.setJSON(StorageKeys.FAVORITE_STOPS, all);
      return false;
    }
    all.unshift(stop);
    await Storage.setJSON(StorageKeys.FAVORITE_STOPS, all);
    return true;
  },
};
