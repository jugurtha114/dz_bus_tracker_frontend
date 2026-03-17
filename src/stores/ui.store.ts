import { create } from 'zustand';
import type { SupportedLocale } from '@i18n/index';

interface UIState {
  locale: SupportedLocale;
  isNetworkAvailable: boolean;
  isRTL: boolean;
  confirmDialog: {
    visible: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null;

  setLocale: (locale: SupportedLocale) => void;
  setNetworkAvailable: (available: boolean) => void;
  showConfirm: (title: string, message: string, onConfirm: () => void) => void;
  hideConfirm: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  locale: 'fr',
  isNetworkAvailable: true,
  isRTL: false,
  confirmDialog: null,

  setLocale: (locale) =>
    set({ locale, isRTL: locale === 'ar' }),

  setNetworkAvailable: (isNetworkAvailable) => set({ isNetworkAvailable }),

  showConfirm: (title, message, onConfirm) =>
    set({ confirmDialog: { visible: true, title, message, onConfirm } }),

  hideConfirm: () => set({ confirmDialog: null }),
}));
