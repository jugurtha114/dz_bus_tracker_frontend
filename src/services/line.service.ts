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
    const [{ data: line }, stopsRes] = await Promise.allSettled([
      apiClient.get(ENDPOINTS.LINES.DETAIL(id)),
      apiClient.get(`${ENDPOINTS.STOPS.LIST}?line=${id}&page_size=50`),
    ]).then(([l, s]) => [
      l.status === 'fulfilled' ? l.value : { data: {} },
      s.status === 'fulfilled' ? s.value.data : { count: 0, results: [] },
    ] as const);
    const stopsList = (stopsRes as { results?: unknown[] }).results ?? [];
    return {
      ...line,
      stops_count: (stopsRes as { count?: number }).count ?? stopsList.length,
      stops_details: stopsList,
    } as LineDetail;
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
    const { data } = await apiClient.get(`${ENDPOINTS.BUSES.ACTIVE}?line=${id}`);
    const raw: Array<Record<string, unknown>> = Array.isArray(data) ? data : (data.buses ?? []);
    return raw.map((b) => {
      const loc = b.current_location as Record<string, unknown> | null | undefined;
      const passengerCount = (b.passenger_count ?? b.current_passengers ?? 0) as number;
      const capacity = (b.capacity ?? 40) as number;
      const ratio = capacity > 0 ? passengerCount / capacity : 0;
      const occupancyLevel = ratio >= 0.8 ? 'high' : ratio >= 0.5 ? 'medium' : 'low';
      return {
        id: b.id as string,
        license_plate: b.license_plate as string,
        model: (b.model ?? '') as string,
        capacity,
        status: (b.status ?? 'active') as import('@app-types/bus.types').Bus['status'],
        driver: b.driver as string | undefined,
        latitude: loc ? (loc.latitude as number) : undefined,
        longitude: loc ? (loc.longitude as number) : undefined,
        passenger_count: passengerCount,
        occupancy_level: occupancyLevel,
        created_at: b.created_at as string,
        updated_at: b.updated_at as string,
      } as import('@app-types/bus.types').Bus;
    });
  },
};
