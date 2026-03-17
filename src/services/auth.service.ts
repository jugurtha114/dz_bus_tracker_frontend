import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { LoginPayload, RegisterPayload, DriverRegisterPayload, AuthTokens, User, UserRole } from '@app-types/user.types';

interface AuthResponse {
  tokens: AuthTokens;
  user: User;
}

// Backend returns user_type / phone_number — map to frontend User shape
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapUser(raw: any): User {
  return {
    id: raw.id,
    email: raw.email,
    phone: raw.phone_number ?? raw.phone ?? '',
    first_name: raw.first_name ?? '',
    last_name: raw.last_name ?? '',
    role: (raw.user_type ?? raw.role ?? 'passenger') as UserRole,
    status: raw.is_active ? 'active' : 'inactive',
    avatar: raw.profile?.avatar ?? raw.avatar ?? undefined,
    date_joined: raw.date_joined ?? '',
    last_login: raw.last_login,
    is_verified: raw.is_active ?? true,
  };
}

export const AuthService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post(ENDPOINTS.AUTH.LOGIN, payload);
    return {
      tokens: { access: data.access, refresh: data.refresh },
      user: mapUser(data.user),
    };
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post(ENDPOINTS.AUTH.REGISTER, payload);
    return {
      tokens: { access: data.access, refresh: data.refresh },
      user: mapUser(data.user),
    };
  },

  async driverRegister(payload: DriverRegisterPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post(ENDPOINTS.AUTH.DRIVER_REGISTER, payload);
    return {
      tokens: { access: data.access, refresh: data.refresh },
      user: mapUser(data.user),
    };
  },

  async logout(): Promise<void> {
    await apiClient.post(ENDPOINTS.AUTH.LOGOUT);
  },

  async forgotPassword(email: string): Promise<void> {
    await apiClient.post(ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
  },

  async resetPassword(token: string, password: string): Promise<void> {
    await apiClient.post(ENDPOINTS.AUTH.RESET_PASSWORD, { token, password });
  },

  async changePassword(userId: string, old_password: string, new_password: string): Promise<void> {
    await apiClient.post(ENDPOINTS.AUTH.CHANGE_PASSWORD(userId), { old_password, new_password });
  },

  async getMe(): Promise<User> {
    const { data } = await apiClient.get(ENDPOINTS.AUTH.ME);
    return mapUser(data);
  },
};
