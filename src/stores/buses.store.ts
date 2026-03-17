import { create } from 'zustand';
import type { Bus, BusLocation } from '@app-types/bus.types';

interface BusesState {
  buses: Map<string, Bus>;
  activeBuses: string[]; // IDs of active buses
  isLoading: boolean;
  error: string | null;

  setBuses: (buses: Bus[]) => void;
  updateBusLocation: (location: BusLocation) => void;
  updateBus: (id: string, partial: Partial<Bus>) => void;
  getBus: (id: string) => Bus | undefined;
  getActiveBuses: () => Bus[];
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useBusesStore = create<BusesState>((set, get) => ({
  buses: new Map(),
  activeBuses: [],
  isLoading: false,
  error: null,

  setBuses: (buses: Bus[]) => {
    const map = new Map<string, Bus>();
    buses.forEach((b) => map.set(b.id, b));
    set({ buses: map, activeBuses: buses.filter((b) => b.status === 'active').map((b) => b.id) });
  },

  updateBusLocation: (location: BusLocation) => {
    set((state) => {
      const bus = state.buses.get(location.bus_id);
      if (!bus) return state;
      const updated = new Map(state.buses);
      updated.set(location.bus_id, {
        ...bus,
        latitude: location.latitude,
        longitude: location.longitude,
        heading: location.heading,
        speed: location.speed,
        passenger_count: location.passenger_count ?? bus.passenger_count,
        last_location_update: location.timestamp,
      });
      return { buses: updated };
    });
  },

  updateBus: (id: string, partial: Partial<Bus>) => {
    set((state) => {
      const bus = state.buses.get(id);
      if (!bus) return state;
      const updated = new Map(state.buses);
      updated.set(id, { ...bus, ...partial });
      return { buses: updated };
    });
  },

  getBus: (id: string) => get().buses.get(id),

  getActiveBuses: () => {
    const { buses, activeBuses } = get();
    return activeBuses.map((id) => buses.get(id)!).filter(Boolean);
  },

  setLoading: (isLoading: boolean) => set({ isLoading }),
  setError: (error: string | null) => set({ error }),
}));
