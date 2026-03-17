import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { Trip, StartTripPayload } from '@app-types/trip.types';
import type { WaitingReport, WaitingReportPayload, Anomaly } from '@app-types/tracking.types';

export const TrackingService = {
  async getTrips(params?: Record<string, unknown>): Promise<PaginatedResponse<Trip>> {
    const { data } = await apiClient.get(ENDPOINTS.TRACKING.TRIPS, { params });
    return data;
  },

  async getActiveTrip(): Promise<Trip | null> {
    try {
      const { data } = await apiClient.get(ENDPOINTS.TRACKING.ACTIVE_TRIP);
      return data;
    } catch {
      return null;
    }
  },

  async startTrip(payload: StartTripPayload): Promise<Trip> {
    const { data } = await apiClient.post(ENDPOINTS.TRACKING.START_TRIP, payload);
    return data;
  },

  async endTrip(id: string): Promise<Trip> {
    const { data } = await apiClient.post(ENDPOINTS.TRACKING.END_TRIP(id));
    return data;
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
};
