import { useAuthStore } from '@stores/auth.store';

export const useAuth = () => {
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const error = useAuthStore((s) => s.error);
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const logout = useAuthStore((s) => s.logout);
  const clearError = useAuthStore((s) => s.clearError);
  const isAuthenticated = user !== null;

  return { user, isLoading, error, login, register, logout, clearError, isAuthenticated };
};
