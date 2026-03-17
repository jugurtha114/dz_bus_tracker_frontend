import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { Driver, DriverPerformance } from '@app-types/driver.types';

export const DriverService = {
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<Driver>> {
    const { data } = await apiClient.get(ENDPOINTS.DRIVERS.LIST, { params });
    return data;
  },

  async getById(id: string): Promise<Driver> {
    const { data } = await apiClient.get(ENDPOINTS.DRIVERS.DETAIL(id));
    return data;
  },

  async getMyProfile(): Promise<Driver> {
    const { data } = await apiClient.get(ENDPOINTS.DRIVERS.MY_PROFILE);
    return data;
  },

  async getPending(): Promise<PaginatedResponse<Driver>> {
    const { data } = await apiClient.get(ENDPOINTS.DRIVERS.PENDING);
    return data;
  },

  async approve(id: string): Promise<Driver> {
    const { data } = await apiClient.post(ENDPOINTS.DRIVERS.APPROVE(id));
    return data;
  },

  async reject(id: string, reason: string): Promise<Driver> {
    const { data } = await apiClient.post(ENDPOINTS.DRIVERS.REJECT(id), { reason });
    return data;
  },

  async suspend(id: string, reason: string): Promise<Driver> {
    const { data } = await apiClient.post(ENDPOINTS.DRIVERS.SUSPEND(id), { reason });
    return data;
  },

  async getPerformance(): Promise<DriverPerformance> {
    const { data } = await apiClient.get(ENDPOINTS.DRIVERS.PERFORMANCE);
    return data;
  },
};
