import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { Trip, StartTripPayload } from '@app-types/trip.types';
import type { WaitingReport, WaitingReportPayload, Anomaly } from '@app-types/tracking.types';

// Backend returns snake_case fields with different names — normalise to frontend types
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapTrip(raw: any): Trip {
  return {
    id: raw.id,
    bus: raw.bus,
    bus_details: raw.bus_details ?? undefined,
    line: raw.line,
    line_details: raw.line_details ?? undefined,
    driver: raw.driver,
    start_stop: raw.start_stop,
    end_stop: raw.end_stop ?? undefined,
    status: raw.is_completed ? 'completed' : raw.status ?? 'active',
    started_at: raw.start_time ?? raw.started_at ?? '',
    ended_at: raw.end_time ?? raw.ended_at ?? undefined,
    duration_seconds: raw.duration_seconds ?? undefined,
    distance_km: raw.distance != null ? parseFloat(raw.distance) : raw.distance_km,
    passenger_count: raw.max_passengers ?? raw.passenger_count ?? 0,
    // Bus capacity is not included in the trip API response — leave undefined so
    // the fill-rate bar in trip detail is not shown with an incorrect 100% ratio.
    max_passenger_count: undefined,
    earnings: raw.earnings ?? undefined,
    created_at: raw.created_at,
  };
}

export const TrackingService = {
  async getTrips(params?: Record<string, unknown>): Promise<PaginatedResponse<Trip>> {
    const { data } = await apiClient.get(ENDPOINTS.TRACKING.TRIPS, {
      params: { expand_bus: true, expand_line: true, ...params },
    });
    return { ...data, results: (data.results ?? []).map(mapTrip) };
  },

  async getActiveTrip(): Promise<Trip | null> {
    try {
      const { data } = await apiClient.get(ENDPOINTS.TRACKING.ACTIVE_TRIP, {
        params: { expand_bus: true, expand_line: true },
      });
      // Returns paginated list — take first result
      const raw = data?.results?.[0] ?? (Array.isArray(data) ? data[0] : data);
      return raw?.id ? mapTrip(raw) : null;
    } catch {
      return null;
    }
  },

  async getTripById(id: string): Promise<Trip> {
    const { data } = await apiClient.get(ENDPOINTS.TRACKING.TRIP_DETAIL(id), {
      params: { expand_bus: true, expand_line: true },
    });
    return mapTrip(data);
  },

  async startTrip(payload: StartTripPayload): Promise<Trip> {
    const postData = await apiClient.post(ENDPOINTS.TRACKING.START_TRIP, payload);
    // Re-fetch with expand params so bus_details/line_details are populated
    const { data } = await apiClient.get(
      ENDPOINTS.TRACKING.TRIP_DETAIL(postData.data.id),
      { params: { expand_bus: true, expand_line: true } }
    );
    return mapTrip(data);
  },

  async endTrip(id: string): Promise<Trip> {
    const { data } = await apiClient.post(ENDPOINTS.TRACKING.END_TRIP(id));
    return mapTrip(data);
  },

  async reportWaiting(payload: WaitingReportPayload): Promise<WaitingReport> {
    const { data } = await apiClient.post(ENDPOINTS.TRACKING.WAITING_REPORTS, payload);
    return data;
  },

  async verifyWaitingReport(id: string): Promise<WaitingReport> {
    const { data } = await apiClient.post(ENDPOINTS.TRACKING.VERIFY_REPORT(id));
    return data;
  },

  async getAnomalies(params?: Record<string, unknown>): Promise<PaginatedResponse<Anomaly>> {
    const { data } = await apiClient.get(ENDPOINTS.TRACKING.ANOMALIES, { params });
    return data;
  },

  async resolveAnomaly(id: string): Promise<Anomaly> {
    const { data } = await apiClient.post(ENDPOINTS.TRACKING.RESOLVE_ANOMALY(id));
    return data;
  },

  async getWaitingReports(params?: Record<string, unknown>): Promise<PaginatedResponse<WaitingReport>> {
    const { data } = await apiClient.get(ENDPOINTS.TRACKING.WAITING_REPORTS, {
      params: { expand_stop: true, ...params },
    });
    return data;
  },
};
