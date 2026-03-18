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

  async getBusesAtStop(stopId: string): Promise<Bus[]> {
    // active-buses doesn't support ?stop= filter — get all buses and filter by nearest_stop
    const { data } = await apiClient.get(ENDPOINTS.BUSES.ACTIVE);
    const raw: Array<Record<string, unknown>> = Array.isArray(data) ? data : (data.buses ?? []);
    return raw.filter((b) => {
      const loc = b.current_location as Record<string, unknown> | null | undefined;
      const nearestStop = loc?.nearest_stop as Record<string, unknown> | null | undefined;
      return nearestStop?.id === stopId;
    }) as unknown as Bus[];
  },
};
