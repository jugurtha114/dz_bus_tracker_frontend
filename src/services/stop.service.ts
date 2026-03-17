import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { Stop } from '@app-types/stop.types';
import type { Bus } from '@app-types/bus.types';

export const StopService = {
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<Stop>> {
    const { data } = await apiClient.get(ENDPOINTS.STOPS.LIST, { params });
    return data;
  },

  async getById(id: string): Promise<Stop> {
    const { data } = await apiClient.get(ENDPOINTS.STOPS.DETAIL(id));
    return data;
  },

  async getNearby(latitude: number, longitude: number, radius?: number): Promise<Stop[]> {
    const { data } = await apiClient.get(ENDPOINTS.STOPS.NEARBY, {
      params: { latitude, longitude, radius: radius ?? 500 },
    });
    return data;
  },

  async create(payload: Partial<Stop>): Promise<Stop> {
    const { data } = await apiClient.post(ENDPOINTS.STOPS.CREATE, payload);
    return data;
  },

  async update(id: string, payload: Partial<Stop>): Promise<Stop> {
    const { data } = await apiClient.patch(ENDPOINTS.STOPS.UPDATE(id), payload);
    return data;
  },

  async getBusesAtStop(id: string): Promise<Bus[]> {
    // Backend doesn't expose /stops/{id}/buses/ — use active-buses filtered by stop
    const { data } = await apiClient.get(`${ENDPOINTS.BUSES.ACTIVE}?stop=${id}`);
    const raw: Array<Record<string, unknown>> = Array.isArray(data) ? data : (data.buses ?? []);
    return raw as unknown as Bus[];
  },
};
