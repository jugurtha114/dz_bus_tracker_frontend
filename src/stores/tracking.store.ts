import { create } from 'zustand';
import type { Trip } from '@app-types/trip.types';
import type { WaitingReport } from '@app-types/tracking.types';

interface TrackingState {
  activeTrip: Trip | null;
  tripHistory: Trip[];
  waitingReports: WaitingReport[];
  isTracking: boolean;

  setActiveTrip: (trip: Trip | null) => void;
  setTripHistory: (trips: Trip[]) => void;
  addWaitingReport: (report: WaitingReport) => void;
  setIsTracking: (tracking: boolean) => void;
}

export const useTrackingStore = create<TrackingState>((set) => ({
  activeTrip: null,
  tripHistory: [],
  waitingReports: [],
  isTracking: false,

  setActiveTrip: (trip) => set({ activeTrip: trip }),
  setTripHistory: (trips) => set({ tripHistory: trips }),
  addWaitingReport: (report) =>
    set((state) => ({ waitingReports: [report, ...state.waitingReports] })),
  setIsTracking: (isTracking) => set({ isTracking }),
}));
