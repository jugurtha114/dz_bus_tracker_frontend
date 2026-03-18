export interface Line {
  id: string;
  name: string;
  code: string;
  color: string;
  description?: string;
  start_stop: string;
  end_stop: string;
  stops: string[] | null;
  stops_count: number;
  is_active: boolean;
  frequency_minutes?: number;
  operating_hours_start?: string;
  operating_hours_end?: string;
  created_at: string;
}

export interface LineDetail extends Line {
  stops_details: import('./stop.types').Stop[];
  active_buses_count: number;
}
