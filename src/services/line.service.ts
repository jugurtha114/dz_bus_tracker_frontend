import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { Line, LineDetail } from '@app-types/line.types';
import type { Bus } from '@app-types/bus.types';

export const LineService = {
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<Line>> {
    const { data } = await apiClient.get(ENDPOINTS.LINES.LIST, { params });
    return data;
  },

  async getById(id: string): Promise<LineDetail> {
    const { data } = await apiClient.get(ENDPOINTS.LINES.DETAIL(id));
    return data;
  },

  async create(payload: Partial<Line>): Promise<Line> {
    const { data } = await apiClient.post(ENDPOINTS.LINES.CREATE, payload);
    return data;
  },

  async update(id: string, payload: Partial<Line>): Promise<Line> {
    const { data } = await apiClient.patch(ENDPOINTS.LINES.UPDATE(id), payload);
    return data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(ENDPOINTS.LINES.DELETE(id));
  },

  async getActiveBuses(id: string): Promise<Bus[]> {
    const { data } = await apiClient.get(ENDPOINTS.LINES.ACTIVE_BUSES(id));
    return data;
  },
};
