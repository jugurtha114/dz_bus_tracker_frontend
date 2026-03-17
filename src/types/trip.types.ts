export type TripStatus = 'pending' | 'active' | 'completed' | 'cancelled';

export interface Trip {
  id: string;
  bus: string;
  bus_details?: {
    id: string;
    license_plate: string;
    model: string;
  };
  line: string;
  line_details?: {
    id: string;
    name: string;
    code: string;
    color: string;
  };
  driver: string;
  start_stop: string;
  end_stop?: string;
  status: TripStatus;
  started_at: string;
  ended_at?: string;
  duration_seconds?: number;
  distance_km?: number;
  passenger_count: number;
  max_passenger_count?: number;
  earnings?: number;
  created_at: string;
}

export interface StartTripPayload {
  bus: string;
  line: string;
  start_stop: string;
}
