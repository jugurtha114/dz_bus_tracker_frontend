import { create } from 'zustand';
import { Storage, StorageKeys } from '@utils/storage';
import i18next from '@i18n/index';
import type { SupportedLocale } from '@i18n/index';

interface UIState {
  locale: SupportedLocale;
  isNetworkAvailable: boolean;
  isRTL: boolean;
  darkMode: boolean;
  locationBg: boolean;
  driverBgTracking: boolean;
  driverNotifications: boolean;
  confirmDialog: {
    visible: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel?: () => void;
    confirmLabel?: string;
    cancelLabel?: string;
    danger?: boolean;
  } | null;

  loadSettings: () => Promise<void>;
  setLocale: (locale: SupportedLocale) => void;
  setDarkMode: (value: boolean) => void;
  setLocationBg: (value: boolean) => void;
  setDriverBgTracking: (value: boolean) => void;
  setDriverNotifications: (value: boolean) => void;
  setNetworkAvailable: (available: boolean) => void;
  showConfirm: (title: string, message: string, onConfirm: () => void, onCancel?: () => void, options?: { confirmLabel?: string; cancelLabel?: string; danger?: boolean }) => void;
  hideConfirm: () => void;
}

interface PersistedSettings {
  darkMode?: boolean;
  locationBg?: boolean;
  driverBgTracking?: boolean;
  driverNotifications?: boolean;
  locale?: SupportedLocale;
}

export const useUIStore = create<UIState>((set, get) => ({
  locale: 'fr',
  isNetworkAvailable: true,
  isRTL: false,
  darkMode: true,
  locationBg: false,
  driverBgTracking: true,
  driverNotifications: true,
  confirmDialog: null,

  loadSettings: async () => {
    try {
      const saved = await Storage.getJSON<PersistedSettings>(StorageKeys.THEME);
      if (saved) {
        set({
          darkMode: saved.darkMode ?? true,
          locationBg: saved.locationBg ?? false,
          driverBgTracking: saved.driverBgTracking ?? true,
          driverNotifications: saved.driverNotifications ?? true,
          ...(saved.locale ? { locale: saved.locale, isRTL: saved.locale === 'ar' } : {}),
        });
        // Sync i18next language with the persisted locale
        if (saved.locale) {
          i18next.changeLanguage(saved.locale).catch(() => {});
        }
      }
    } catch { /* ignore */ }
  },

  setLocale: (locale) => {
    set({ locale, isRTL: locale === 'ar' });
    i18next.changeLanguage(locale).catch(() => {});
    const s = get();
    Storage.setJSON<PersistedSettings>(StorageKeys.THEME, {
      darkMode: s.darkMode, locationBg: s.locationBg,
      driverBgTracking: s.driverBgTracking, driverNotifications: s.driverNotifications, locale,
    }).catch(() => {});
  },

  setDarkMode: (darkMode) => {
    set({ darkMode });
    const s = get();
    Storage.setJSON<PersistedSettings>(StorageKeys.THEME, {
      darkMode, locationBg: s.locationBg,
      driverBgTracking: s.driverBgTracking, driverNotifications: s.driverNotifications, locale: s.locale,
    }).catch(() => {});
  },

  setLocationBg: (locationBg) => {
    set({ locationBg });
    const s = get();
    Storage.setJSON<PersistedSettings>(StorageKeys.THEME, {
      darkMode: s.darkMode, locationBg,
      driverBgTracking: s.driverBgTracking, driverNotifications: s.driverNotifications, locale: s.locale,
    }).catch(() => {});
  },

  setDriverBgTracking: (driverBgTracking) => {
    set({ driverBgTracking });
    const s = get();
    Storage.setJSON<PersistedSettings>(StorageKeys.THEME, {
      darkMode: s.darkMode, locationBg: s.locationBg,
      driverBgTracking, driverNotifications: s.driverNotifications, locale: s.locale,
    }).catch(() => {});
  },

  setDriverNotifications: (driverNotifications) => {
    set({ driverNotifications });
    const s = get();
    Storage.setJSON<PersistedSettings>(StorageKeys.THEME, {
      darkMode: s.darkMode, locationBg: s.locationBg,
      driverBgTracking: s.driverBgTracking, driverNotifications, locale: s.locale,
    }).catch(() => {});
  },

  setNetworkAvailable: (isNetworkAvailable) => set({ isNetworkAvailable }),

  showConfirm: (title, message, onConfirm, onCancel, options) =>
    set({ confirmDialog: { visible: true, title, message, onConfirm, onCancel, ...options } }),

  hideConfirm: () => set({ confirmDialog: null }),
}));
