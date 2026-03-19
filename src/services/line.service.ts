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
      apiClient.get(ENDPOINTS.STOPS.LIST, { params: { line_id: id, page_size: 50 } }),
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
    // active-buses doesn't support ?line= filter — get all and filter by current_line
    const { data } = await apiClient.get(ENDPOINTS.BUSES.ACTIVE);
    const raw: Array<Record<string, unknown>> = Array.isArray(data) ? data : (data.buses ?? []);
    return raw
      .filter((b) => {
        const lineRaw = b.current_line as Record<string, unknown> | string | null | undefined;
        const lineId = typeof lineRaw === 'object' && lineRaw !== null ? (lineRaw.id as string) : (lineRaw as string | undefined);
        return lineId === id;
      })
      .map((b) => {
        const loc = b.current_location as Record<string, unknown> | null | undefined;
        const paxRaw = b.passenger_count;
        const passengerCount: number = typeof paxRaw === 'number'
          ? paxRaw
          : ((paxRaw as Record<string, unknown> | null | undefined)?.count as number | undefined) ?? 0;
        const capacity = (b.capacity ?? 40) as number;
        const ratio = capacity > 0 ? passengerCount / capacity : 0;
        const occupancyLevel = ratio >= 0.8 ? 'high' : ratio >= 0.5 ? 'medium' : 'low';
        const lineRaw2 = b.current_line as Record<string, unknown> | string | null | undefined;
        return {
          id: b.id as string,
          license_plate: b.license_plate as string,
          model: (b.model ?? '') as string,
          capacity,
          status: (b.status ?? 'active') as import('@app-types/bus.types').Bus['status'],
          current_line: typeof lineRaw2 === 'object' && lineRaw2 !== null ? (lineRaw2.id as string) : (lineRaw2 as string | undefined),
          driver: b.driver as string | undefined,
          latitude: loc ? (loc.latitude as number) : undefined,
          longitude: loc ? (loc.longitude as number) : undefined,
          heading: loc ? (loc.heading as number | undefined) : undefined,
          speed: loc ? (loc.speed as number | undefined) : undefined,
          passenger_count: passengerCount,
          occupancy_level: occupancyLevel as import('@app-types/bus.types').Bus['occupancy_level'],
          last_location_update: loc ? (loc.updated_at as string | undefined) : undefined,
          created_at: b.created_at as string,
          updated_at: b.updated_at as string,
        } as Bus;
      });
  },
};
