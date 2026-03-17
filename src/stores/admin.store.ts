import { create } from 'zustand';
import type { Driver } from '@app-types/driver.types';
import type { Bus } from '@app-types/bus.types';

interface AdminStats {
  total_buses: number;
  active_buses: number;
  total_drivers: number;
  pending_drivers: number;
  pending_buses: number;
  active_trips: number;
  total_passengers_today: number;
  open_anomalies: number;
}

interface AdminState {
  stats: AdminStats | null;
  pendingDrivers: Driver[];
  pendingBuses: Bus[];
  isLoading: boolean;

  setStats: (stats: AdminStats) => void;
  setPendingDrivers: (drivers: Driver[]) => void;
  setPendingBuses: (buses: Bus[]) => void;
  removeDriver: (id: string) => void;
  removeBus: (id: string) => void;
  setLoading: (loading: boolean) => void;
}

export const useAdminStore = create<AdminState>((set) => ({
  stats: null,
  pendingDrivers: [],
  pendingBuses: [],
  isLoading: false,

  setStats: (stats) => set({ stats }),
  setPendingDrivers: (pendingDrivers) => set({ pendingDrivers }),
  setPendingBuses: (pendingBuses) => set({ pendingBuses }),
  removeDriver: (id) =>
    set((state) => ({
      pendingDrivers: state.pendingDrivers.filter((d) => d.id !== id),
    })),
  removeBus: (id) =>
    set((state) => ({
      pendingBuses: state.pendingBuses.filter((b) => b.id !== id),
    })),
  setLoading: (isLoading) => set({ isLoading }),
}));
