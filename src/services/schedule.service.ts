import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';

interface Schedule {
  id: string;
  line: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  frequency_minutes?: number;
  is_active: boolean;
}

export const ScheduleService = {
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<Schedule>> {
    const { data } = await apiClient.get(ENDPOINTS.SCHEDULES.LIST, { params });
    return data;
  },

  async getByLine(lineId: string): Promise<Schedule[]> {
    const { data } = await apiClient.get(ENDPOINTS.SCHEDULES.BY_LINE(lineId));
    return Array.isArray(data) ? data : data.results ?? [];
  },

  async create(payload: Partial<Schedule>): Promise<Schedule> {
    const { data } = await apiClient.post(ENDPOINTS.SCHEDULES.CREATE, payload);
    return data;
  },

  async update(id: string, payload: Partial<Schedule>): Promise<Schedule> {
    const { data } = await apiClient.patch(ENDPOINTS.SCHEDULES.DETAIL(id), payload);
    return data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(ENDPOINTS.SCHEDULES.DETAIL(id));
  },
};
