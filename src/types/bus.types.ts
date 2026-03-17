export type BusStatus = 'active' | 'inactive' | 'maintenance' | 'pending_approval';
export type OccupancyLevel = 'low' | 'medium' | 'high';

export interface Bus {
  id: string;
  license_plate: string;
  model: string;
  capacity: number;
  status: BusStatus;
  current_line?: string;
  driver?: string;
  latitude?: number;
  longitude?: number;
  heading?: number;
  speed?: number;
  passenger_count?: number;
  occupancy_level: OccupancyLevel;
  last_location_update?: string;
  created_at: string;
  updated_at: string;
}

export interface BusLocation {
  bus_id: string;
  latitude: number;
  longitude: number;
  heading?: number;
  speed?: number;
  passenger_count?: number;
  timestamp: string;
}

export interface UpdateLocationPayload {
  latitude: number;
  longitude: number;
  heading?: number;
  speed?: number;
}
