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

  // radius is in km (backend unit). Default 1 km = 1000 m.
  async getNearby(latitude: number, longitude: number, radiusKm?: number): Promise<Stop[]> {
    const { data } = await apiClient.get(ENDPOINTS.STOPS.NEARBY, {
      params: { latitude, longitude, radius: radiusKm ?? 1 },
    });
    // Backend always returns paginated envelope {count, next, previous, results}
    return Array.isArray(data) ? data : (data.results ?? []);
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
    // active-buses doesn't support ?stop= filter — get all buses, filter by nearest_stop, then normalise
    const { data } = await apiClient.get(ENDPOINTS.BUSES.ACTIVE);
    const raw: Array<Record<string, unknown>> = Array.isArray(data) ? data : (data.buses ?? []);
    return raw
      .filter((b) => {
        const loc = b.current_location as Record<string, unknown> | null | undefined;
        const nearestStop = loc?.nearest_stop as Record<string, unknown> | null | undefined;
        return nearestStop?.id === stopId;
      })
      .map((b) => {
        const loc = b.current_location as Record<string, unknown> | null | undefined;
        const paxRaw = b.passenger_count;
        const passengerCount: number = typeof paxRaw === 'number'
          ? paxRaw
          : ((paxRaw as Record<string, unknown> | null | undefined)?.count as number | undefined) ?? 0;
        const capacity = (b.capacity ?? 40) as number;
        const ratio = capacity > 0 ? passengerCount / capacity : 0;
        const occupancyLevel: Bus['occupancy_level'] = ratio >= 0.8 ? 'high' : ratio >= 0.5 ? 'medium' : 'low';
        const lineRaw = b.current_line as Record<string, unknown> | string | null | undefined;
        return {
          id: b.id as string,
          license_plate: b.license_plate as string,
          model: (b.model ?? '') as string,
          capacity,
          status: (b.status ?? 'active') as Bus['status'],
          current_line: typeof lineRaw === 'object' && lineRaw !== null ? (lineRaw.id as string) : (lineRaw as string | undefined),
          driver: b.driver as string | undefined,
          latitude: loc ? (loc.latitude as number) : undefined,
          longitude: loc ? (loc.longitude as number) : undefined,
          heading: loc ? (loc.heading as number | undefined) : undefined,
          speed: loc ? (loc.speed as number | undefined) : undefined,
          passenger_count: passengerCount,
          occupancy_level: occupancyLevel,
          last_location_update: loc ? (loc.updated_at as string | undefined) : undefined,
          created_at: b.created_at as string,
          updated_at: b.updated_at as string,
        } as Bus;
      });
  },
};
