import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { User, UserRole } from '@app-types/user.types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapUser(raw: any): User {
  const rawStatus = raw.status as string | undefined;
  let status: User['status'] = 'active';
  if (rawStatus === 'suspended') status = 'suspended';
  else if (rawStatus === 'inactive' || (rawStatus === undefined && raw.is_active === false)) status = 'inactive';
  return {
    id: raw.id,
    email: raw.email ?? '',
    phone: raw.phone_number ?? raw.phone ?? '',
    first_name: raw.first_name ?? '',
    last_name: raw.last_name ?? '',
    role: (raw.user_type ?? raw.role ?? 'passenger') as UserRole,
    status,
    avatar: raw.profile?.avatar ?? raw.avatar ?? undefined,
    date_joined: raw.date_joined ?? '',
    last_login: raw.last_login,
    is_verified: raw.is_active ?? true,
  };
}

export const UserService = {
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<User>> {
    const { data } = await apiClient.get(ENDPOINTS.USERS.LIST, { params });
    const results = (data.results ?? data ?? []).map(mapUser);
    return { ...data, results };
  },

  async getById(id: string): Promise<User> {
    const { data } = await apiClient.get(ENDPOINTS.USERS.DETAIL(id));
    return mapUser(data);
  },

  async updateProfile(payload: Partial<User>): Promise<User> {
    const { data } = await apiClient.patch(ENDPOINTS.USERS.UPDATE_PROFILE, payload);
    return data;
  },

  async uploadAvatar(imageUri: string): Promise<User> {
    const formData = new FormData();
    const filename = imageUri.split('/').pop() ?? 'avatar.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';
    formData.append('avatar', { uri: imageUri, name: filename, type } as unknown as Blob);
    const { data } = await apiClient.patch(ENDPOINTS.USERS.UPLOAD_AVATAR, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};
