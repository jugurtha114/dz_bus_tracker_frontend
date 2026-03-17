import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { User } from '@app-types/user.types';

export const UserService = {
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<User>> {
    const { data } = await apiClient.get(ENDPOINTS.USERS.LIST, { params });
    return data;
  },

  async getById(id: string): Promise<User> {
    const { data } = await apiClient.get(ENDPOINTS.USERS.DETAIL(id));
    return data;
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
