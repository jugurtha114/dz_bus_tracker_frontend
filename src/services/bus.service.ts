import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { Bus, UpdateLocationPayload } from '@app-types/bus.types';

export const BusService = {
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<Bus>> {
    const { data } = await apiClient.get(ENDPOINTS.BUSES.LIST, { params });
    return data;
  },

  async getById(id: string): Promise<Bus> {
    const { data } = await apiClient.get(ENDPOINTS.BUSES.DETAIL(id));
    return data;
  },

  async getActive(): Promise<Bus[]> {
    const { data } = await apiClient.get(ENDPOINTS.BUSES.ACTIVE);
    // Backend returns {count, buses:[...]} — unwrap and normalise
    const raw: Array<Record<string, unknown>> = Array.isArray(data) ? data : (data.buses ?? []);
    return raw.map((b) => {
      const loc = b.current_location as Record<string, unknown> | null | undefined;
      // passenger_count from active_buses is sometimes a nested {count, capacity, ...} object
      const paxRaw = b.passenger_count;
      const passengerCount: number = typeof paxRaw === 'number'
        ? paxRaw
        : ((paxRaw as Record<string, unknown> | null | undefined)?.count as number | undefined) ?? (b.current_passengers as number | undefined) ?? 0;
      const capacity = (b.capacity ?? 40) as number;
      const ratio = capacity > 0 ? passengerCount / capacity : 0;
      const occupancyLevel = ratio >= 0.8 ? 'high' : ratio >= 0.5 ? 'medium' : 'low';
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
      } satisfies Bus;
    });
  },

  async getMyBuses(): Promise<Bus[]> {
    try {
      // Get driver profile to find driver ID, then filter buses
      const { data: profile } = await apiClient.get(ENDPOINTS.DRIVERS.MY_PROFILE);
      const driverId = profile?.id;
      if (!driverId) return [];
      const { data } = await apiClient.get(ENDPOINTS.BUSES.MY_BUSES, { params: { driver: driverId } });
      return Array.isArray(data) ? data : (data?.results ?? []);
    } catch {
      return [];
    }
  },

  async getPending(page = 1, pageSize = 20): Promise<PaginatedResponse<Bus>> {
    const { data } = await apiClient.get(ENDPOINTS.BUSES.LIST, {
      params: { is_approved: false, page, page_size: pageSize },
    });
    return data;
  },

  async create(payload: FormData): Promise<Bus> {
    const { data } = await apiClient.post(ENDPOINTS.BUSES.CREATE, payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async update(id: string, payload: Partial<Bus>): Promise<Bus> {
    const { data } = await apiClient.patch(ENDPOINTS.BUSES.UPDATE(id), payload);
    return data;
  },

  async approve(id: string): Promise<Bus> {
    const { data } = await apiClient.post(ENDPOINTS.BUSES.APPROVE(id), { approve: true });
    return data;
  },

  async reject(id: string, reason: string): Promise<Bus> {
    const { data } = await apiClient.post(ENDPOINTS.BUSES.REJECT(id), { approve: false, reason });
    return data;
  },

  async updateLocation(id: string, payload: UpdateLocationPayload): Promise<void> {
    await apiClient.post(ENDPOINTS.BUSES.UPDATE_LOCATION(id), payload);
  },
};
