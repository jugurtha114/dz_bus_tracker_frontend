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

  async getPending(page = 1, pageSize = 20): Promise<PaginatedResponse<Driver>> {
    const { data } = await apiClient.get(ENDPOINTS.DRIVERS.LIST, {
      params: { status: 'pending_approval', expand_user: true, page, page_size: pageSize },
    });
    return data;
  },

  async approve(id: string): Promise<Driver> {
    const { data } = await apiClient.post(ENDPOINTS.DRIVERS.APPROVE(id), { approve: true });
    return data;
  },

  async reject(id: string, reason: string): Promise<Driver> {
    // Backend DriverApprovalSerializer expects 'rejection_reason' field
    const { data } = await apiClient.post(ENDPOINTS.DRIVERS.REJECT(id), { rejection_reason: reason });
    return data;
  },

  async suspend(id: string, reason: string): Promise<Driver> {
    const { data } = await apiClient.post(ENDPOINTS.DRIVERS.SUSPEND(id), { reason });
    return data;
  },

  async getPerformance(): Promise<DriverPerformance> {
    const { data } = await apiClient.get(ENDPOINTS.DRIVERS.PERFORMANCE);
    // Backend may return a list (all drivers) or a single object — handle both
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = Array.isArray(data) ? data[0] : (data?.results?.[0] ?? data);
    if (!raw) return { total_trips: 0, total_distance: 0, average_rating: 0, on_time_percentage: 0, total_passengers: 0, this_month_trips: 0, this_month_earnings: 0 };
    return {
      total_trips: raw.total_trips ?? 0,
      total_distance: raw.total_distance ?? 0,
      average_rating: parseFloat(raw.passenger_rating ?? raw.average_rating ?? '0'),
      on_time_percentage: raw.on_time_percentage ?? 0,
      total_passengers: raw.total_passengers ?? 0,
      this_month_trips: raw.this_month_trips ?? 0,
      this_month_earnings: raw.this_month_earnings ?? 0,
    };
  },
};
