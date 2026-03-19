import { create } from 'zustand';
import { Storage, StorageKeys } from '@utils/storage';
import { onAuthFailure } from '@api/client';
import type { User, AuthTokens, LoginPayload, RegisterPayload } from '@app-types/user.types';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;

  initialize: () => Promise<void>;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => {
  // Register auth failure handler — clear storage so stale tokens don't re-hydrate on next launch
  onAuthFailure(async () => {
    await Promise.all([
      Storage.delete(StorageKeys.ACCESS_TOKEN),
      Storage.delete(StorageKeys.REFRESH_TOKEN),
      Storage.delete(StorageKeys.USER),
    ]).catch(() => {});
    set({ user: null, tokens: null });
  });

  return {
    user: null,
    tokens: null,
    isInitialized: false,
    isLoading: false,
    error: null,

    initialize: async () => {
      try {
        const [accessToken, refreshToken, user] = await Promise.all([
          Storage.get(StorageKeys.ACCESS_TOKEN),
          Storage.get(StorageKeys.REFRESH_TOKEN),
          Storage.getJSON<User>(StorageKeys.USER),
        ]);

        if (accessToken && refreshToken && user) {
          set({
            tokens: { access: accessToken, refresh: refreshToken },
            user,
          });
        }
      } catch {
        // Corrupted storage — start fresh
      } finally {
        set({ isInitialized: true });
      }
    },

    login: async (payload: LoginPayload) => {
      set({ isLoading: true, error: null });
      try {
        // Lazy import to avoid circular deps
        const { AuthService } = await import('@services/auth.service');
        const { tokens, user } = await AuthService.login(payload);
        await Promise.all([
          Storage.set(StorageKeys.ACCESS_TOKEN, tokens.access),
          Storage.set(StorageKeys.REFRESH_TOKEN, tokens.refresh),
          Storage.setJSON(StorageKeys.USER, user),
        ]);
        set({ tokens, user, isLoading: false });
      } catch (err: unknown) {
        // apiClient interceptor rejects with ApiError shape: { status, message, detail, errors }
        const e = err as { status?: number; message?: string; detail?: string; errors?: Record<string, unknown> };
        const fieldErrors = e.errors ?? {};
        const message =
          e.detail ??
          (fieldErrors.non_field_errors as string[] | undefined)?.[0] ??
          (e.status === 401 ? 'Email ou mot de passe incorrect' : undefined) ??
          e.message ??
          'Connexion impossible. Vérifiez vos identifiants.';
        set({ error: message, isLoading: false });
        throw err;
      }
    },

    register: async (payload: RegisterPayload) => {
      set({ isLoading: true, error: null });
      try {
        const { AuthService } = await import('@services/auth.service');
        const { tokens, user } = await AuthService.register(payload);
        await Promise.all([
          Storage.set(StorageKeys.ACCESS_TOKEN, tokens.access),
          Storage.set(StorageKeys.REFRESH_TOKEN, tokens.refresh),
          Storage.setJSON(StorageKeys.USER, user),
        ]);
        set({ tokens, user, isLoading: false });
      } catch (err: unknown) {
        const e = err as { status?: number; message?: string; detail?: string; errors?: Record<string, unknown> };
        const fieldErrors = e.errors ?? {};
        const message =
          e.detail ??
          (fieldErrors.email as string[] | undefined)?.[0] ??
          (fieldErrors.password as string[] | undefined)?.[0] ??
          (fieldErrors.phone_number as string[] | undefined)?.[0] ??
          (fieldErrors.non_field_errors as string[] | undefined)?.[0] ??
          e.message ??
          'Inscription impossible. Vérifiez les informations saisies.';
        set({ error: message, isLoading: false });
        throw err;
      }
    },

    logout: async () => {
      try {
        const { AuthService } = await import('@services/auth.service');
        await AuthService.logout();
      } catch {
        // Ignore logout errors
      } finally {
        await Promise.all([
          Storage.delete(StorageKeys.ACCESS_TOKEN),
          Storage.delete(StorageKeys.REFRESH_TOKEN),
          Storage.delete(StorageKeys.USER),
        ]);
        set({ user: null, tokens: null });
      }
    },

    setUser: (user: User) => {
      // Fire-and-forget — store update is synchronous, storage write is best-effort
      Storage.setJSON(StorageKeys.USER, user).catch(() => {});
      set({ user });
    },

    clearError: () => set({ error: null }),
  };
});
