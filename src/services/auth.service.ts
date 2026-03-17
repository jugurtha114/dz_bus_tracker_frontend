import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { LoginPayload, RegisterPayload, DriverRegisterPayload, AuthTokens, User } from '@app-types/user.types';

interface AuthResponse {
  tokens: AuthTokens;
  user: User;
}

export const AuthService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post(ENDPOINTS.AUTH.LOGIN, payload);
    return {
      tokens: { access: data.access, refresh: data.refresh },
      user: data.user,
    };
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post(ENDPOINTS.AUTH.REGISTER, payload);
    return {
      tokens: { access: data.access, refresh: data.refresh },
      user: data.user,
    };
  },

  async driverRegister(payload: DriverRegisterPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post(ENDPOINTS.AUTH.DRIVER_REGISTER, payload);
    return {
      tokens: { access: data.access, refresh: data.refresh },
      user: data.user,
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

  async changePassword(old_password: string, new_password: string): Promise<void> {
    await apiClient.post(ENDPOINTS.AUTH.CHANGE_PASSWORD, { old_password, new_password });
  },

  async getMe(): Promise<User> {
    const { data } = await apiClient.get(ENDPOINTS.AUTH.ME);
    return data;
  },
};
