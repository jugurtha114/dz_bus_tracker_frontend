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
    // Backend UserCreateSerializer expects phone_number and confirm_password
    const { data } = await apiClient.post(ENDPOINTS.AUTH.REGISTER, {
      email: payload.email,
      password: payload.password,
      confirm_password: payload.password,
      first_name: payload.first_name,
      last_name: payload.last_name,
      phone_number: payload.phone,
    });
    return {
      tokens: { access: data.access, refresh: data.refresh },
      user: mapUser(data.user),
    };
  },

  async driverRegister(payload: DriverRegisterPayload): Promise<AuthResponse> {
    // Backend DriverRegistrationSerializer expects multipart/form-data with image uploads
    const formData = new FormData();
    formData.append('email', payload.email);
    formData.append('password', payload.password);
    formData.append('confirm_password', payload.password);
    formData.append('first_name', payload.first_name);
    formData.append('last_name', payload.last_name);
    formData.append('phone_number', payload.phone);
    formData.append('driver_license_number', payload.license_number);
    formData.append('id_card_number', payload.id_card_number);
    formData.append('years_of_experience', String(payload.years_of_experience));

    if (payload.id_card_photo_uri) {
      const filename = payload.id_card_photo_uri.split('/').pop() ?? 'id_card.jpg';
      formData.append('id_card_photo', { uri: payload.id_card_photo_uri, name: filename, type: 'image/jpeg' } as unknown as Blob);
    }
    if (payload.driver_license_photo_uri) {
      const filename = payload.driver_license_photo_uri.split('/').pop() ?? 'license.jpg';
      formData.append('driver_license_photo', { uri: payload.driver_license_photo_uri, name: filename, type: 'image/jpeg' } as unknown as Blob);
    }

    const { data } = await apiClient.post(ENDPOINTS.AUTH.DRIVER_REGISTER, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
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
