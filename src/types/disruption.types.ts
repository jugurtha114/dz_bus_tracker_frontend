export type DisruptionType =
  | 'road_closure'
  | 'accident'
  | 'maintenance'
  | 'weather'
  | 'event'
  | 'other';

export type DisruptionStatus = 'active' | 'scheduled' | 'resolved';
export type DisruptionSeverity = 'low' | 'medium' | 'high';

export interface ServiceDisruption {
  id: string;
  type: DisruptionType;
  severity: DisruptionSeverity;
  status: DisruptionStatus;
  title: string;
  description: string;
  affected_lines: string[];
  affected_stops: string[];
  starts_at: string;
  ends_at?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface CreateDisruptionPayload {
  type: DisruptionType;
  severity: DisruptionSeverity;
  title: string;
  description: string;
  affected_lines?: string[];
  affected_stops?: string[];
  starts_at: string;
  ends_at?: string;
}
