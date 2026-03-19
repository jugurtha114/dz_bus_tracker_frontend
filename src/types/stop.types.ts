export interface Stop {
  id: string;
  name: string;
  code: string;
  latitude: number;
  longitude: number;
  address?: string;
  lines: string[];
  lines_count: number;
  is_active: boolean;
  waiting_count?: number;
  distance_m?: number;
  created_at: string;
}
