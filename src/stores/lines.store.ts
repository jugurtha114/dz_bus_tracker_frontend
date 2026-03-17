import { create } from 'zustand';
import type { Line } from '@app-types/line.types';
import type { Stop } from '@app-types/stop.types';

interface LinesState {
  lines: Line[];
  stops: Stop[];
  isLoading: boolean;

  setLines: (lines: Line[]) => void;
  setStops: (stops: Stop[]) => void;
  getLine: (id: string) => Line | undefined;
  getStop: (id: string) => Stop | undefined;
  setLoading: (loading: boolean) => void;
}

export const useLinesStore = create<LinesState>((set, get) => ({
  lines: [],
  stops: [],
  isLoading: false,

  setLines: (lines) => set({ lines }),
  setStops: (stops) => set({ stops }),
  getLine: (id) => get().lines.find((l) => l.id === id),
  getStop: (id) => get().stops.find((s) => s.id === id),
  setLoading: (isLoading) => set({ isLoading }),
}));
